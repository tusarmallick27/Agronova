import { NextResponse } from "next/server";
import { fetchWeatherIntelligence } from "@/lib/external-apis";
import { getAuthenticatedUserId, getDashboardPayload } from "@/lib/store";

export async function GET(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  let location = searchParams.get("location")?.trim();
  if (!location) {
    const payload = getDashboardPayload(userId);
    location = payload?.farm.locationName || payload?.profile.location || "Ludhiana, Punjab";
  }
  const weather = await fetchWeatherIntelligence(location);
  return NextResponse.json(weather);
}
