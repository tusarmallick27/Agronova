import { NextResponse } from "next/server";
import { fetchMandiPrices } from "@/lib/external-apis";
import { getAuthenticatedUserId } from "@/lib/store";

export async function GET(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const result = await fetchMandiPrices({
    commodity: searchParams.get("commodity") || undefined,
    state: searchParams.get("state") || undefined,
    district: searchParams.get("district") || undefined,
    market: searchParams.get("market") || undefined,
  });
  return NextResponse.json(result);
}
