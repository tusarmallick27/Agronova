"use client";

import React, { useState } from "react";
import { Droplets, Loader2, Pause, Play, Plus, Trash2, X } from "lucide-react";
import { useAgronova } from "@/components/providers/AgronovaProvider";
import { GlassCard } from "@/components/ui/GlassCard";
import type { IrrigationSchedule } from "@/types/agronova";

export default function IrrigationPage() {
  const { data, weather, refreshData } = useAgronova();
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [fieldId, setFieldId] = useState("");
  const [method, setMethod] =
    useState<IrrigationSchedule["method"]>("Drip Irrigation");
  const [scheduledTime, setScheduledTime] = useState("06:30 AM");
  const [durationMins, setDurationMins] = useState("45");
  const [waterLiters, setWaterLiters] = useState("11000");
  const [threshold, setThreshold] = useState("50");

  if (!data) return null;

  const totalWaterLiters = data.irrigationSchedules.reduce(
    (sum, s) => sum + (s.status !== "paused" ? s.waterLiters : 0),
    0
  );

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const field = data?.fields.find((f) => f.id === fieldId);
      const res = await fetch("/api/irrigation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fieldId: field?.id,
          fieldName: field?.name || "Selected Plot",
          method,
          scheduledTime,
          durationMins: Number(durationMins) || 45,
          waterLiters: Number(waterLiters) || 10000,
          moistureThresholdPct: Number(threshold) || 50,
          currentMoisturePct: field?.moisturePct ?? 54,
          status: "scheduled",
        }),
      });
      if (res.ok) {
        setModalOpen(false);
        await refreshData();
      }
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(s: IrrigationSchedule) {
    const next = s.status === "paused" ? "scheduled" : "paused";
    await fetch("/api/irrigation", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: s.id, status: next }),
    });
    await refreshData();
  }

  async function handleDelete(id: string) {
    await fetch(`/api/irrigation?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await refreshData();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Droplets className="h-5 w-5 text-sky-300" />
            <h1 className="font-display text-2xl font-bold text-white">
              Smart Irrigation Control
            </h1>
          </div>
          <p className="mt-1 text-xs text-emerald-200/75">
            Schedule drip & sprinkler cycles based on field soil moisture thresholds and weather forecasts.
          </p>
        </div>

        <button
          onClick={() => {
            setFieldId(data.fields[0]?.id || "");
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-lime-400 to-emerald-400 px-4 py-2 text-xs font-semibold text-[#05160f] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Schedule</span>
        </button>
      </div>

      {/* Summary Bar */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <GlassCard>
          <div className="text-xs text-emerald-200/75">Active / Queued Cycles</div>
          <div className="mt-1 font-display text-2xl font-bold text-white">
            {data.irrigationSchedules.filter((s) => s.status !== "paused").length}
          </div>
        </GlassCard>
        <GlassCard>
          <div className="text-xs text-emerald-200/75">
            Planned Water Volume
          </div>
          <div className="mt-1 font-display text-2xl font-bold text-sky-300">
            {(totalWaterLiters / 1000).toFixed(1)} kL
          </div>
        </GlassCard>
        <GlassCard>
          <div className="text-xs text-emerald-200/75">
            Weather Irrigation Advisory
          </div>
          <div className="mt-1 font-display text-lg font-bold text-lime-300">
            {weather?.insights.irrigationSuitable.status || "Checking..."}
          </div>
          <p className="mt-0.5 text-[11px] text-emerald-200/70">
            {weather?.insights.irrigationSuitable.reason}
          </p>
        </GlassCard>
      </div>

      {/* Schedule Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {data.irrigationSchedules.map((s) => (
          <GlassCard key={s.id} hover>
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="rounded-md bg-sky-400/15 border border-sky-400/30 px-2 py-0.5 text-[10px] font-semibold text-sky-200">
                  {s.method}
                </span>
                <h3 className="mt-2 font-display text-base font-bold text-white">
                  {s.fieldName}
                </h3>
              </div>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                  s.status === "active"
                    ? "border-lime-400/40 bg-lime-400/20 text-lime-200"
                    : s.status === "paused"
                      ? "border-amber-400/30 bg-amber-500/15 text-amber-200"
                      : "border-emerald-400/25 bg-emerald-500/15 text-emerald-200"
                }`}
              >
                {s.status}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-xl border border-emerald-400/12 bg-emerald-950/55 p-2">
                <div className="text-[10px] text-emerald-200/65">Time</div>
                <div className="mt-0.5 font-semibold text-white">
                  {s.scheduledTime}
                </div>
              </div>
              <div className="rounded-xl border border-emerald-400/12 bg-emerald-950/55 p-2">
                <div className="text-[10px] text-emerald-200/65">Volume</div>
                <div className="mt-0.5 font-mono text-sky-300">
                  {(s.waterLiters / 1000).toFixed(1)} kL
                </div>
              </div>
              <div className="rounded-xl border border-emerald-400/12 bg-emerald-950/55 p-2">
                <div className="text-[10px] text-emerald-200/65">
                  Moisture / Trigger
                </div>
                <div className="mt-0.5 font-mono text-lime-300">
                  {s.currentMoisturePct}% / {s.moistureThresholdPct}%
                </div>
              </div>
            </div>

            {s.notes && (
              <p className="mt-3 text-[11px] text-emerald-200/75">{s.notes}</p>
            )}

            <div className="mt-4 flex items-center justify-end gap-2 border-t border-emerald-400/12 pt-3">
              <button
                onClick={() => toggleStatus(s)}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/20 px-3 py-1.5 text-xs font-medium text-emerald-100 hover:border-lime-400/40 cursor-pointer"
              >
                {s.status === "paused" ? (
                  <>
                    <Play className="h-3.5 w-3.5 text-lime-300" /> Resume
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5 text-amber-300" /> Pause
                  </>
                )}
              </button>
              <button
                onClick={() => handleDelete(s.id)}
                className="rounded-lg p-1.5 text-red-300/80 hover:bg-red-500/15 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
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
                Add Irrigation Schedule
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
                <label className="mb-1 block text-emerald-200/80">Field</label>
                <select
                  value={fieldId}
                  onChange={(e) => setFieldId(e.target.value)}
                  className="w-full rounded-xl border border-emerald-400/20 bg-[#061b12] px-3 py-2 text-white"
                >
                  {data.fields.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-emerald-200/80">Method</label>
                  <select
                    value={method}
                    onChange={(e) =>
                      setMethod(e.target.value as IrrigationSchedule["method"])
                    }
                    className="w-full rounded-xl border border-emerald-400/20 bg-[#061b12] px-2.5 py-2 text-white"
                  >
                    <option value="Drip Irrigation">Drip Irrigation</option>
                    <option value="Sprinkler">Sprinkler</option>
                    <option value="Canal / Furrow">Canal / Furrow</option>
                    <option value="Micro-Jet">Micro-Jet</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-emerald-200/80">Time</label>
                  <input
                    required
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3 py-2 text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-emerald-200/80">
                    Duration (m)
                  </label>
                  <input
                    type="number"
                    required
                    value={durationMins}
                    onChange={(e) => setDurationMins(e.target.value)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-2.5 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-emerald-200/80">
                    Water (L)
                  </label>
                  <input
                    type="number"
                    required
                    value={waterLiters}
                    onChange={(e) => setWaterLiters(e.target.value)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-2.5 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-emerald-200/80">
                    Trigger (%)
                  </label>
                  <input
                    type="number"
                    required
                    value={threshold}
                    onChange={(e) => setThreshold(e.target.value)}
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
                  <span>Save Schedule</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
