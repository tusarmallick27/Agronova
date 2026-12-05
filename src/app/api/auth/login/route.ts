import { NextResponse } from "next/server";
import {
  authenticateFarmer,
  getDemoUserId,
  setSessionCookie,
} from "@/lib/store";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      email?: string;
      password?: string;
      demo?: boolean;
    };

    if (body.demo) {
      const demoId = getDemoUserId();
      await setSessionCookie(demoId);
      return NextResponse.json({ ok: true, userId: demoId, isDemo: true });
    }

    if (!body.email || !body.password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const res = authenticateFarmer(body.email, body.password);
    if (!res.ok) {
      return NextResponse.json({ error: res.error }, { status: 401 });
    }

    await setSessionCookie(res.userId);
    return NextResponse.json({ ok: true, userId: res.userId });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
