import { NextResponse } from "next/server";
import {
  createCrop,
  deleteCrop,
  getAuthenticatedUserId,
  updateCrop,
} from "@/lib/store";

export async function POST(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const created = createCrop(userId, {
    fieldId: body.fieldId || undefined,
    fieldName: body.fieldName || undefined,
    name: String(body.name || "Wheat"),
    variety: body.variety ? String(body.variety) : undefined,
    season: body.season || "Rabi",
    stage: String(body.stage || "Vegetative"),
    areaHectares: Number(body.areaHectares) || 2.0,
    plantedAt: String(body.plantedAt || new Date().toISOString().slice(0, 10)),
    expectedHarvestAt: String(
      body.expectedHarvestAt ||
        new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10)
    ),
    healthScore: Number(body.healthScore ?? 85),
    status: body.status || "growing",
    notes: body.notes ? String(body.notes) : undefined,
  });
  if (!created) return NextResponse.json({ error: "Farm not found" }, { status: 404 });
  return NextResponse.json(created, { status: 201 });
}

export async function PATCH(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  if (!body.id) return NextResponse.json({ error: "Crop id required" }, { status: 400 });
  const updated = updateCrop(userId, body.id, body);
  if (!updated) return NextResponse.json({ error: "Crop not found" }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Crop id required" }, { status: 400 });
  const ok = deleteCrop(userId, id);
  if (!ok) return NextResponse.json({ error: "Crop not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
