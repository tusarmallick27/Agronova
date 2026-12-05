"use client";

import React, { useState } from "react";
import { Loader2, Plus, Tractor, Trash2, Wrench, X } from "lucide-react";
import { useAgronova } from "@/components/providers/AgronovaProvider";
import { GlassCard } from "@/components/ui/GlassCard";
import type { EquipmentItem } from "@/types/agronova";
import { formatDateShort } from "@/lib/utils";

export default function EquipmentPage() {
  const { data, refreshData } = useAgronova();
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [type, setType] = useState("Tractor");
  const [model, setModel] = useState("");
  const [hoursUsed, setHoursUsed] = useState("120");
  const [nextServiceAt, setNextServiceAt] = useState(
    new Date(Date.now() + 60 * 86400000).toISOString().slice(0, 10)
  );

  if (!data) return null;

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/equipment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          type,
          model,
          hoursUsed: Number(hoursUsed) || 0,
          lastServiceAt: new Date().toISOString().slice(0, 10),
          nextServiceAt,
          status: "operational",
        }),
      });
      if (res.ok) {
        setModalOpen(false);
        setName("");
        setModel("");
        await refreshData();
      }
    } finally {
      setSaving(false);
    }
  }

  async function cycleStatus(eq: EquipmentItem) {
    const order: EquipmentItem["status"][] = [
      "operational",
      "maintenance_due",
      "in_repair",
      "idle",
    ];
    const next = order[(order.indexOf(eq.status) + 1) % order.length];
    await fetch("/api/equipment", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: eq.id, status: next }),
    });
    await refreshData();
  }

  async function handleDelete(id: string) {
    await fetch(`/api/equipment?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await refreshData();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Tractor className="h-5 w-5 text-lime-300" />
            <h1 className="font-display text-2xl font-bold text-white">
              Equipment & Machinery Management
            </h1>
          </div>
          <p className="mt-1 text-xs text-emerald-200/75">
            Track farm machinery inventory, operating hours, and preventive maintenance schedules.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-lime-400 to-emerald-400 px-4 py-2 text-xs font-semibold text-[#05160f] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Equipment</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {data.equipment.map((eq) => (
          <GlassCard key={eq.id} hover>
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-lime-300">
                  {eq.type}
                </span>
                <h3 className="mt-1 font-display text-base font-bold text-white">
                  {eq.name}
                </h3>
                <p className="text-xs text-emerald-200/75">{eq.model}</p>
              </div>

              <button
                onClick={() => cycleStatus(eq)}
                title="Click to update status"
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize cursor-pointer ${
                  eq.status === "operational"
                    ? "border-lime-400/35 bg-lime-400/15 text-lime-200"
                    : eq.status === "maintenance_due"
                      ? "border-amber-400/35 bg-amber-500/15 text-amber-200"
                      : "border-emerald-400/20 bg-emerald-950/60 text-emerald-200/75"
                }`}
              >
                {eq.status.replace("_", " ")}
              </button>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-xl border border-emerald-400/12 bg-emerald-950/55 p-2.5">
                <div className="text-[10px] text-emerald-200/65">Hours Used</div>
                <div className="mt-0.5 font-mono font-semibold text-white">
                  {eq.hoursUsed} hrs
                </div>
              </div>
              <div className="rounded-xl border border-emerald-400/12 bg-emerald-950/55 p-2.5">
                <div className="text-[10px] text-emerald-200/65">Last Service</div>
                <div className="mt-0.5 text-emerald-100">
                  {formatDateShort(eq.lastServiceAt)}
                </div>
              </div>
              <div className="rounded-xl border border-emerald-400/12 bg-emerald-950/55 p-2.5">
                <div className="text-[10px] text-emerald-200/65">Next Service</div>
                <div className="mt-0.5 text-amber-200">
                  {formatDateShort(eq.nextServiceAt)}
                </div>
              </div>
            </div>

            {eq.notes && (
              <p className="mt-3 flex items-center gap-1.5 text-[11px] text-emerald-200/75">
                <Wrench className="h-3.5 w-3.5 text-emerald-300" />
                {eq.notes}
              </p>
            )}

            <div className="mt-4 flex justify-end border-t border-emerald-400/12 pt-3">
              <button
                onClick={() => handleDelete(eq.id)}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-red-300/80 hover:bg-red-500/15 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </button>
            </div>
          </GlassCard>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl agro-popover p-6">
            <div className="flex items-center justify-between border-b border-emerald-400/15 pb-3">
              <h3 className="font-display text-base font-semibold text-white">
                Add Farm Equipment
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-emerald-200 hover:bg-emerald-500/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block text-emerald-200/80">
                  Equipment Name
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Rotavator 7ft"
                  className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-emerald-200/80">Type</label>
                  <input
                    required
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-emerald-200/80">Model</label>
                  <input
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3 py-2 text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-emerald-200/80">
                    Hours Used
                  </label>
                  <input
                    type="number"
                    required
                    value={hoursUsed}
                    onChange={(e) => setHoursUsed(e.target.value)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-emerald-200/80">
                    Next Service Date
                  </label>
                  <input
                    type="date"
                    required
                    value={nextServiceAt}
                    onChange={(e) => setNextServiceAt(e.target.value)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-2.5 py-2 text-white"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-emerald-400/20 px-3.5 py-2 text-emerald-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-1.5 rounded-xl bg-lime-400 px-4 py-2 font-semibold text-[#05160f] cursor-pointer"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Save Equipment</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
