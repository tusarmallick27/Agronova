import { NextResponse } from "next/server";
import {
  createEquipment,
  deleteEquipment,
  getAuthenticatedUserId,
  updateEquipment,
} from "@/lib/store";

export async function POST(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const created = createEquipment(userId, {
    name: String(body.name || "Farm Equipment"),
    type: String(body.type || "Tractor"),
    model: String(body.model || "Standard"),
    status: body.status || "operational",
    hoursUsed: Number(body.hoursUsed ?? 0),
    lastServiceAt: String(body.lastServiceAt || new Date().toISOString().slice(0, 10)),
    nextServiceAt: String(
      body.nextServiceAt ||
        new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10)
    ),
    notes: body.notes ? String(body.notes) : undefined,
  });
  if (!created) return NextResponse.json({ error: "Farm not found" }, { status: 404 });
  return NextResponse.json(created, { status: 201 });
}

export async function PATCH(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  if (!body.id) return NextResponse.json({ error: "Equipment id required" }, { status: 400 });
  const updated = updateEquipment(userId, body.id, body);
  if (!updated) return NextResponse.json({ error: "Equipment not found" }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Equipment id required" }, { status: 400 });
  const ok = deleteEquipment(userId, id);
  if (!ok) return NextResponse.json({ error: "Equipment not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
