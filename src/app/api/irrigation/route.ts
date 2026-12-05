import { NextResponse } from "next/server";
import {
  createIrrigation,
  deleteIrrigation,
  getAuthenticatedUserId,
  updateIrrigation,
} from "@/lib/store";

export async function POST(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const created = createIrrigation(userId, {
    fieldId: body.fieldId || undefined,
    fieldName: String(body.fieldName || "Farm Plot"),
    method: body.method || "Drip Irrigation",
    scheduledTime: String(body.scheduledTime || "06:00 AM"),
    durationMins: Number(body.durationMins ?? 45),
    waterLiters: Number(body.waterLiters ?? 10000),
    moistureThresholdPct: Number(body.moistureThresholdPct ?? 48),
    currentMoisturePct: Number(body.currentMoisturePct ?? 54),
    status: body.status || "scheduled",
    notes: body.notes ? String(body.notes) : undefined,
  });
  if (!created) return NextResponse.json({ error: "Farm not found" }, { status: 404 });
  return NextResponse.json(created, { status: 201 });
}

export async function PATCH(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  if (!body.id) return NextResponse.json({ error: "Schedule id required" }, { status: 400 });
  const updated = updateIrrigation(userId, body.id, body);
  if (!updated) return NextResponse.json({ error: "Schedule not found" }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Schedule id required" }, { status: 400 });
  const ok = deleteIrrigation(userId, id);
  if (!ok) return NextResponse.json({ error: "Schedule not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
