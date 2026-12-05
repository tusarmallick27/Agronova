import { NextResponse } from "next/server";
import { getAuthenticatedUserId, updateProfileAndFarm } from "@/lib/store";

export async function PATCH(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const updated = updateProfileAndFarm(userId, {
    profile: body.profile,
    farm: body.farm,
  });
  if (!updated) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }
  return NextResponse.json(updated);
}
