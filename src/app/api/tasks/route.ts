import { NextResponse } from "next/server";
import {
  createTask,
  deleteTask,
  getAuthenticatedUserId,
  updateTask,
} from "@/lib/store";

export async function POST(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const created = createTask(userId, {
    fieldId: body.fieldId || undefined,
    fieldName: body.fieldName || undefined,
    title: String(body.title || "Farm Task"),
    category: body.category || "inspection",
    scheduledFor: String(body.scheduledFor || new Date().toISOString()),
    priority: body.priority || "medium",
    status: body.status || "pending",
    notes: body.notes ? String(body.notes) : undefined,
  });
  if (!created) return NextResponse.json({ error: "Farm not found" }, { status: 404 });
  return NextResponse.json(created, { status: 201 });
}

export async function PATCH(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  if (!body.id) return NextResponse.json({ error: "Task id required" }, { status: 400 });
  const updated = updateTask(userId, body.id, body);
  if (!updated) return NextResponse.json({ error: "Task not found" }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Task id required" }, { status: 400 });
  const ok = deleteTask(userId, id);
  if (!ok) return NextResponse.json({ error: "Task not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
