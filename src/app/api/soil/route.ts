import { NextResponse } from "next/server";
import { createSoilTest, getAuthenticatedUserId } from "@/lib/store";

export async function POST(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const created = createSoilTest(userId, {
    fieldId: body.fieldId || undefined,
    nitrogenKgHa: Number(body.nitrogenKgHa),
    phosphorusKgHa: Number(body.phosphorusKgHa),
    potassiumKgHa: Number(body.potassiumKgHa),
    ph: Number(body.ph),
    organicMatterPct: Number(body.organicMatterPct),
    moisturePct: Number(body.moisturePct),
    source: body.source === "lab_report" ? "lab_report" : "manual_entry",
  });
  if (!created) return NextResponse.json({ error: "Farm not found" }, { status: 404 });
  return NextResponse.json(created, { status: 201 });
}
