import { NextResponse } from "next/server";
import { getAuthenticatedUserId, markNotificationRead } from "@/lib/store";

export async function PATCH(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { id?: string };
  markNotificationRead(userId, body.id);
  return NextResponse.json({ ok: true });
}
