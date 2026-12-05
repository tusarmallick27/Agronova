import { NextResponse } from "next/server";
import { getAuthenticatedUserId, getDashboardPayload } from "@/lib/store";

export async function GET() {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const payload = getDashboardPayload(userId);
  if (!payload) {
    return NextResponse.json({ error: "Farm profile not found" }, { status: 404 });
  }
  return NextResponse.json(payload);
}
