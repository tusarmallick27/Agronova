import { NextResponse } from "next/server";
import {
  createField,
  deleteField,
  getAuthenticatedUserId,
  updateField,
} from "@/lib/store";
import type { FieldPlot, IrrigationStatus } from "@/types/agronova";
import { polygonAreaSqm, ringCentroid, sanitizeBoundary, sqmToHectares } from "@/lib/geo";

const IRRIGATION_STATUSES: IrrigationStatus[] = ["optimal", "scheduled", "attention", "off"];

function cleanText(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().slice(0, max);
  return trimmed.length > 0 ? trimmed : null;
}

function clampNumber(value: unknown, min: number, max: number): number | null {
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return Math.min(max, Math.max(min, n));
}

function boundaryPatch(raw: unknown):
  | { ok: true; patch: Pick<FieldPlot, "boundary" | "centroid" | "areaHectares"> }
  | { ok: false; error: string } {
  const boundary = sanitizeBoundary(raw);
  if (!boundary) {
    return {
      ok: false,
      error: "Boundary must be a polygon of 3–1000 valid [longitude, latitude] points.",
    };
  }
  const hectares = sqmToHectares(polygonAreaSqm(boundary));
  return {
    ok: true,
    patch: {
      boundary,
      centroid: ringCentroid(boundary),
      areaHectares: Number(hectares.toFixed(4)),
    },
  };
}

export async function POST(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  let geo: Partial<Pick<FieldPlot, "boundary" | "centroid" | "areaHectares">> = {};
  if (body.boundary !== undefined && body.boundary !== null) {
    const result = boundaryPatch(body.boundary);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
    geo = result.patch;
  }

  const created = createField(userId, {
    name: cleanText(body.name, 80) || "New Plot",
    areaHectares: geo.areaHectares ?? (clampNumber(body.areaHectares, 0.01, 100000) || 2.5),
    status: body.status === "inactive" ? "inactive" : "active",
    cropType: cleanText(body.cropType, 60) || "Wheat",
    soilCondition: cleanText(body.soilCondition, 120) || "Loamy — Standard",
    moisturePct: clampNumber(body.moisturePct, 0, 100) ?? 55,
    healthScore: clampNumber(body.healthScore, 0, 100) ?? 84,
    irrigationStatus: IRRIGATION_STATUSES.includes(body.irrigationStatus)
      ? body.irrigationStatus
      : "scheduled",
    markerX: 50,
    markerY: 50,
    polygonPoints: "",
    boundary: geo.boundary,
    centroid: geo.centroid,
  });
  if (!created) return NextResponse.json({ error: "Farm not found" }, { status: 404 });
  return NextResponse.json(created, { status: 201 });
}

export async function PATCH(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => null);
  if (!body || typeof body.id !== "string") {
    return NextResponse.json({ error: "Field id required" }, { status: 400 });
  }

  const patch: Partial<FieldPlot> = {};
  const name = cleanText(body.name, 80);
  if (name) patch.name = name;
  const cropType = cleanText(body.cropType, 60);
  if (cropType) patch.cropType = cropType;
  const soil = cleanText(body.soilCondition, 120);
  if (soil) patch.soilCondition = soil;
  if (body.status === "active" || body.status === "inactive") patch.status = body.status;
  if (IRRIGATION_STATUSES.includes(body.irrigationStatus)) patch.irrigationStatus = body.irrigationStatus;
  if (body.moisturePct !== undefined) {
    const v = clampNumber(body.moisturePct, 0, 100);
    if (v !== null) patch.moisturePct = v;
  }
  if (body.healthScore !== undefined) {
    const v = clampNumber(body.healthScore, 0, 100);
    if (v !== null) patch.healthScore = v;
  }
  if (body.areaHectares !== undefined && body.boundary === undefined) {
    const v = clampNumber(body.areaHectares, 0.01, 100000);
    if (v !== null) patch.areaHectares = v;
  }

  if (body.boundary === null) {
    patch.boundary = undefined;
    patch.centroid = undefined;
  } else if (body.boundary !== undefined) {
    const result = boundaryPatch(body.boundary);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
    Object.assign(patch, result.patch);
  }

  const updated = updateField(userId, body.id, patch);
  if (!updated) return NextResponse.json({ error: "Field not found" }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Field id required" }, { status: 400 });
  const ok = deleteField(userId, id);
  if (!ok) return NextResponse.json({ error: "Field not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
