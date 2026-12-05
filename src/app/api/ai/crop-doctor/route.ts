import { NextResponse } from "next/server";
import { analyzeCropImage, checkRateLimit } from "@/lib/ai";
import {
  getAuthenticatedUserId,
  getDashboardPayload,
  saveCropAnalysis,
} from "@/lib/store";

export async function POST(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const limit = checkRateLimit(`crop_doctor:${userId}`, 8, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Rate limit reached. Please wait ${limit.retryAfterSec}s before analyzing another image.`,
      },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as {
      imageDataUrl?: string;
      cropSelected?: string;
    };

    if (!body.imageDataUrl || !body.imageDataUrl.startsWith("data:image/")) {
      return NextResponse.json(
        { error: "Please upload a valid crop or leaf image (JPEG/PNG/WebP)." },
        { status: 400 }
      );
    }

    const match = body.imageDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!match) {
      return NextResponse.json({ error: "Invalid image data encoding." }, { status: 400 });
    }

    const mimeType = match[1];
    const base64Data = match[2];

    if (base64Data.length > 7_000_000) {
      return NextResponse.json(
        { error: "Image is too large (max ~5 MB)." },
        { status: 413 }
      );
    }

    const payload = getDashboardPayload(userId);
    if (!payload) {
      return NextResponse.json({ error: "Farm profile not found." }, { status: 404 });
    }

    const analysis = await analyzeCropImage({
      base64Data,
      mimeType,
      cropSelected: body.cropSelected,
      farmLocation: payload.farm.locationName,
      userId,
      farmId: payload.farm.id,
    });

    // Save compact thumbnail reference or metadata in history
    const saved = {
      ...analysis,
      imagePreviewUrl: body.imageDataUrl.length < 350_000 ? body.imageDataUrl : undefined,
    };
    saveCropAnalysis(saved);

    return NextResponse.json(saved);
  } catch (err) {
    console.error("Crop doctor error:", err);
    return NextResponse.json(
      { error: "Unable to complete crop image analysis right now." },
      { status: 500 }
    );
  }
}
