import { NextResponse } from "next/server";
import { chatWithAgronovaAssistant, checkRateLimit } from "@/lib/ai";
import { getAuthenticatedUserId, getDashboardPayload } from "@/lib/store";
import type { LanguageCode } from "@/types/agronova";

export async function POST(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const limit = checkRateLimit(`assistant:${userId}`, 20, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Try again in ${limit.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as {
      message?: string;
      language?: LanguageCode;
      history?: Array<{ role: "user" | "assistant"; content: string }>;
    };

    if (!body.message || !body.message.trim()) {
      return NextResponse.json({ error: "Message cannot be empty." }, { status: 400 });
    }

    const payload = getDashboardPayload(userId);
    const farmContext = payload
      ? [
          `Farm: ${payload.farm.name} (${payload.farm.totalAreaHectares} ha) in ${payload.farm.locationName}${payload.farm.isDemo ? " [Demonstration Farm]" : ""}`,
          `Crops: ${payload.crops.map((c) => `${c.name} (${c.stage}, ${c.areaHectares} ha)`).join("; ") || "None registered"}`,
          `Latest Soil Reading: ${
            payload.soilTests[0]
              ? `N=${payload.soilTests[0].nitrogenKgHa}, P=${payload.soilTests[0].phosphorusKgHa}, K=${payload.soilTests[0].potassiumKgHa}, pH=${payload.soilTests[0].ph}, Moisture=${payload.soilTests[0].moisturePct}% (${payload.soilTests[0].source})`
              : "No soil tests recorded yet"
          }`,
        ].join("\n")
      : "No farm context loaded.";

    const lang: LanguageCode =
      body.language === "hi" || body.language === "bn" ? body.language : "en";

    const result = await chatWithAgronovaAssistant({
      message: body.message.trim(),
      language: lang,
      history: Array.isArray(body.history) ? body.history : [],
      farmContext,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error("AI Assistant error:", err);
    return NextResponse.json(
      { error: "AI Assistant encountered an error. Please retry." },
      { status: 500 }
    );
  }
}
