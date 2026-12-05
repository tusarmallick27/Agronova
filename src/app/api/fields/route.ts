import { NextResponse } from "next/server";
import {
  createField,
  deleteField,
  getAuthenticatedUserId,
  updateField,
} from "@/lib/store";

export async function POST(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const created = createField(userId, {
    name: String(body.name || "New Plot"),
    areaHectares: Number(body.areaHectares) || 2.5,
    status: body.status === "inactive" ? "inactive" : "active",
    cropType: String(body.cropType || "Wheat"),
    soilCondition: String(body.soilCondition || "Loamy — Standard"),
    moisturePct: Number(body.moisturePct ?? 55),
    healthScore: Number(body.healthScore ?? 84),
    irrigationStatus: body.irrigationStatus || "scheduled",
    markerX: Number(body.markerX ?? 50),
    markerY: Number(body.markerY ?? 50),
    polygonPoints: String(body.polygonPoints || "350,180 550,180 560,310 340,310"),
  });
  if (!created) return NextResponse.json({ error: "Farm not found" }, { status: 404 });
  return NextResponse.json(created, { status: 201 });
}

export async function PATCH(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  if (!body.id) return NextResponse.json({ error: "Field id required" }, { status: 400 });
  const updated = updateField(userId, body.id, body);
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
