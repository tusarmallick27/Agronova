import { area as turfArea } from "@turf/area";

export type LngLat = [number, number];

export const ACRES_PER_HECTARE = 2.471053814671653;
export const MAX_BOUNDARY_VERTICES = 1000;
export const INDIA_CENTER: LngLat = [78.9629, 22.5937];
export const INDIA_ZOOM = 4.2;

function closeRing(ring: LngLat[]): LngLat[] {
  if (ring.length === 0) return ring;
  const [first, last] = [ring[0], ring[ring.length - 1]];
  return first[0] === last[0] && first[1] === last[1] ? ring : [...ring, first];
}

export function openRing(ring: LngLat[]): LngLat[] {
  if (ring.length < 2) return ring;
  const [first, last] = [ring[0], ring[ring.length - 1]];
  return first[0] === last[0] && first[1] === last[1] ? ring.slice(0, -1) : ring;
}

export function toClosedPolygonCoords(ring: LngLat[]): LngLat[][] {
  return [closeRing(ring)];
}

/** Geodesic area in square metres, computed on the WGS84 ellipsoid approximation used by Turf. */
export function polygonAreaSqm(ring: LngLat[]): number {
  if (ring.length < 3) return 0;
  return turfArea({ type: "Polygon", coordinates: toClosedPolygonCoords(ring) });
}

export function sqmToHectares(sqm: number): number {
  return sqm / 10000;
}

export function hectaresToAcres(ha: number): number {
  return ha * ACRES_PER_HECTARE;
}

export function formatAreaParts(hectares: number) {
  return {
    hectares: hectares >= 100 ? hectares.toFixed(1) : hectares.toFixed(2),
    acres: hectaresToAcres(hectares).toFixed(2),
  };
}

export function ringCentroid(ring: LngLat[]): { lat: number; lng: number } {
  const pts = openRing(ring);
  const sum = pts.reduce((acc, [lng, lat]) => [acc[0] + lng, acc[1] + lat], [0, 0]);
  return {
    lng: Number((sum[0] / pts.length).toFixed(6)),
    lat: Number((sum[1] / pts.length).toFixed(6)),
  };
}

export function ringBounds(ring: LngLat[]): [LngLat, LngLat] {
  let [minLng, minLat, maxLng, maxLat] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [lng, lat] of ring) {
    minLng = Math.min(minLng, lng);
    minLat = Math.min(minLat, lat);
    maxLng = Math.max(maxLng, lng);
    maxLat = Math.max(maxLat, lat);
  }
  return [
    [minLng, minLat],
    [maxLng, maxLat],
  ];
}

/** Validates untrusted boundary input; returns a cleaned open ring or null. */
export function sanitizeBoundary(input: unknown): LngLat[] | null {
  if (!Array.isArray(input)) return null;
  const ring: LngLat[] = [];
  for (const pt of input) {
    if (!Array.isArray(pt) || pt.length < 2) return null;
    const lng = Number(pt[0]);
    const lat = Number(pt[1]);
    if (!Number.isFinite(lng) || !Number.isFinite(lat)) return null;
    if (lng < -180 || lng > 180 || lat < -90 || lat > 90) return null;
    ring.push([Number(lng.toFixed(7)), Number(lat.toFixed(7))]);
  }
  const open = openRing(ring);
  if (open.length < 3 || open.length > MAX_BOUNDARY_VERTICES) return null;
  if (polygonAreaSqm(open) <= 1) return null;
  return open;
}

function parseCoordinatePart(raw: string, kind: "lat" | "lng"): number | null {
  const m = raw.trim().match(/^([+-]?\d+(?:\.\d+)?)\s*°?\s*([NSEW])?$/i);
  if (!m) return null;
  let value = Number(m[1]);
  const hemi = m[2]?.toUpperCase();
  if (hemi) {
    if (kind === "lat" && !["N", "S"].includes(hemi)) return null;
    if (kind === "lng" && !["E", "W"].includes(hemi)) return null;
    if (hemi === "S" || hemi === "W") value = -Math.abs(value);
  }
  const limit = kind === "lat" ? 90 : 180;
  return Math.abs(value) <= limit ? value : null;
}

/** Parses "30.90, 75.85" or "30.90N 75.85E" (latitude first). */
export function parseCoordinateQuery(query: string): { lat: number; lng: number } | null {
  const parts = query.trim().split(/[,\s;]+/).filter(Boolean);
  if (parts.length !== 2) return null;
  const lat = parseCoordinatePart(parts[0], "lat");
  const lng = parseCoordinatePart(parts[1], "lng");
  if (lat === null || lng === null) return null;
  return { lat, lng };
}

export function formatLatLng(lat: number, lng: number, digits = 5): string {
  const ns = lat >= 0 ? "N" : "S";
  const ew = lng >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(digits)}° ${ns}, ${Math.abs(lng).toFixed(digits)}° ${ew}`;
}
