import { NextResponse } from "next/server";
import { createPasswordReset } from "@/lib/store";

export async function POST(req: Request) {
  try {
    const { email } = (await req.json()) as { email?: string };
    if (!email) {
      return NextResponse.json({ error: "Email is required." }, { status: 400 });
    }
    const result = createPasswordReset(email);
    return NextResponse.json({
      ok: true,
      message:
        "If an account exists for this email, password reset instructions have been prepared.",
      demoResetLink: result.demoResetLink,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
