import { NextResponse } from "next/server";
import { registerFarmer, setSessionCookie } from "@/lib/store";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      email: string;
      password: string;
      fullName: string;
      location: string;
      farmName: string;
      totalAreaHectares: number;
      primaryCrops: string[];
    };

    const res = registerFarmer({
      email: body.email || "",
      password: body.password || "",
      fullName: body.fullName || "",
      location: body.location || "",
      farmName: body.farmName || "",
      totalAreaHectares: Number(body.totalAreaHectares) || 5,
      primaryCrops: Array.isArray(body.primaryCrops) ? body.primaryCrops : [],
    });

    if (!res.ok) {
      return NextResponse.json({ error: res.error }, { status: 400 });
    }

    await setSessionCookie(res.userId);
    return NextResponse.json({ ok: true, userId: res.userId }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to register account." },
      { status: 400 }
    );
  }
}
