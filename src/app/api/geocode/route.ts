import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/store";

interface NominatimResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  type?: string;
  addresstype?: string;
  boundingbox?: [string, string, string, string];
}

export interface GeocodeResult {
  id: string;
  label: string;
  type: string;
  lat: number;
  lng: number;
  bbox?: [number, number, number, number];
}

const USER_AGENT = `AgroNova/1.0 (+${process.env.NEXT_PUBLIC_APP_URL || "https://agronova-blush.vercel.app"})`;

export async function GET(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const q = new URL(req.url).searchParams.get("q")?.trim() || "";
  if (q.length < 2 || q.length > 120) {
    return NextResponse.json({ error: "Search must be 2–120 characters." }, { status: 400 });
  }

  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", q);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "6");
  url.searchParams.set("addressdetails", "0");

  try {
    const res = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, "Accept-Language": "en" },
      next: { revalidate: 60 * 60 * 24 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      return NextResponse.json(
        { error: `Location service responded with ${res.status}. Try again shortly.` },
        { status: 502 }
      );
    }
    const raw = (await res.json()) as NominatimResult[];
    const results: GeocodeResult[] = raw.map((r) => {
      const bb = r.boundingbox?.map(Number);
      return {
        id: String(r.place_id),
        label: r.display_name,
        type: r.addresstype || r.type || "place",
        lat: Number(r.lat),
        lng: Number(r.lon),
        bbox:
          bb && bb.length === 4 && bb.every(Number.isFinite)
            ? [bb[2], bb[0], bb[3], bb[1]]
            : undefined,
      };
    });
    return NextResponse.json({
      results,
      attribution: "Search © OpenStreetMap contributors (Nominatim)",
    });
  } catch {
    return NextResponse.json(
      { error: "Location service is unreachable. Check your connection and try again." },
      { status: 504 }
    );
  }
}
