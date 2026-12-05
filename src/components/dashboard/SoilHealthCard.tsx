"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FlaskConical, Loader2, Plus, X } from "lucide-react";
import { useAgronova } from "@/components/providers/AgronovaProvider";
import { DataSourceBadge, GlassCard } from "@/components/ui/GlassCard";
import { cn, formatDateShort } from "@/lib/utils";

export function SoilHealthCard() {
  const { data, refreshData } = useAgronova();
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [fieldId, setFieldId] = useState("");
  const [nVal, setNVal] = useState("255");
  const [pVal, setPVal] = useState("22");
  const [kVal, setKVal] = useState("185");
  const [phVal, setPhVal] = useState("6.8");
  const [omVal, setOmVal] = useState("0.9");
  const [moistVal, setMoistVal] = useState("56");

  if (!data) return null;
  const latest = data.soilTests[0] || null;

  async function handleSaveSoil(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/soil", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fieldId: fieldId || undefined,
          nitrogenKgHa: Number(nVal),
          phosphorusKgHa: Number(pVal),
          potassiumKgHa: Number(kVal),
          ph: Number(phVal),
          organicMatterPct: Number(omVal),
          moisturePct: Number(moistVal),
          source: "manual_entry",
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

  const metrics = latest
    ? [
        {
          label: "Nitrogen (N)",
          value: `${latest.nitrogenKgHa} kg/ha`,
          pct: Math.min(100, Math.round((latest.nitrogenKgHa / 320) * 100)),
          color: "from-lime-400 to-emerald-400",
        },
        {
          label: "Phosphorus (P)",
          value: `${latest.phosphorusKgHa} kg/ha`,
          pct: Math.min(100, Math.round((latest.phosphorusKgHa / 35) * 100)),
          color: "from-emerald-400 to-teal-400",
        },
        {
          label: "Potassium (K)",
          value: `${latest.potassiumKgHa} kg/ha`,
          pct: Math.min(100, Math.round((latest.potassiumKgHa / 240) * 100)),
          color: "from-amber-300 to-lime-400",
        },
        {
          label: "Soil pH",
          value: latest.ph.toFixed(1),
          pct: Math.min(100, Math.round((latest.ph / 9) * 100)),
          color: "from-lime-300 to-emerald-500",
        },
        {
          label: "Organic Matter",
          value: `${latest.organicMatterPct.toFixed(2)}%`,
          pct: Math.min(100, Math.round((latest.organicMatterPct / 1.5) * 100)),
          color: "from-emerald-300 to-lime-400",
        },
        {
          label: "Moisture Level",
          value: `${latest.moisturePct}%`,
          pct: Math.min(100, Math.round(latest.moisturePct)),
          color: "from-sky-400 to-emerald-400",
        },
      ]
    : [];

  return (
    <>
      <GlassCard delay={0.2} className="flex flex-col justify-between">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-base font-semibold text-white">
                Soil Health Summary
              </h2>
              {latest && (
                <DataSourceBadge
                  isDemo={latest.source === "sample_demo"}
                  label={
                    latest.source === "sample_demo"
                      ? "Sample Soil Data"
                      : "Farmer Soil Test"
                  }
                />
              )}
            </div>
            <p className="mt-0.5 text-xs text-emerald-200/70">
              {latest
                ? `${latest.fieldName || "Farm Composite"} • ${formatDateShort(latest.testedAt)}`
                : "No physical soil test recorded yet"}
            </p>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1 rounded-xl border border-lime-400/35 bg-lime-400/15 px-2.5 py-1.5 text-xs font-semibold text-lime-200 hover:bg-lime-400/25 transition cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Enter Test</span>
          </button>
        </div>

        {!latest ? (
          <div className="my-6 rounded-2xl border border-dashed border-emerald-400/25 bg-emerald-950/40 p-5 text-center">
            <FlaskConical className="mx-auto h-7 w-7 text-lime-300/80" />
            <p className="mt-2 text-xs font-medium text-white">
              No Soil Test Results Logged
            </p>
            <p className="mt-1 text-[11px] text-emerald-200/70">
              Enter your Soil Health Card or lab NPK & pH values to unlock tailored fertilizer guidance.
            </p>
            <button
              onClick={() => setModalOpen(true)}
              className="mt-3 rounded-xl bg-lime-400 px-3.5 py-1.5 text-xs font-semibold text-[#05160f] cursor-pointer"
            >
              Add Soil Reading
            </button>
          </div>
        ) : (
          <>
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {metrics.map((m) => (
                <div
                  key={m.label}
                  className="rounded-xl border border-emerald-400/15 bg-emerald-950/55 p-2.5"
                >
                  <div className="text-[11px] text-emerald-200/75">{m.label}</div>
                  <div className="mt-1 font-mono text-sm font-bold text-white">
                    {m.value}
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-emerald-950">
                    <div
                      className={cn("h-full rounded-full bg-gradient-to-r", m.color)}
                      style={{ width: `${m.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3 rounded-xl border border-emerald-400/15 bg-emerald-950/50 p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-emerald-100">
                  Classification:{" "}
                  <span
                    className={cn(
                      latest.classification === "Optimal"
                        ? "text-lime-300"
                        : latest.classification === "Moderate"
                          ? "text-amber-300"
                          : "text-red-300"
                    )}
                  >
                    {latest.classification}
                  </span>
                </span>
                <Link
                  href="/soil"
                  className="text-[11px] text-lime-300 hover:underline"
                >
                  Full History →
                </Link>
              </div>
              <p className="mt-1.5 text-[11px] text-emerald-200/80 leading-relaxed">
                {latest.recommendations[0]}
              </p>
            </div>
          </>
        )}
      </GlassCard>

      {/* Manual Soil Test Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl agro-popover p-6">
            <div className="flex items-center justify-between border-b border-emerald-400/15 pb-3">
              <h3 className="font-display text-base font-semibold text-white">
                Log Soil Test Results
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-emerald-200 hover:bg-emerald-500/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveSoil} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block text-emerald-200/80">
                  Associated Field (Optional)
                </label>
                <select
                  value={fieldId}
                  onChange={(e) => setFieldId(e.target.value)}
                  className="w-full rounded-xl border border-emerald-400/20 bg-[#061b12] px-3 py-2 text-white"
                >
                  <option value="">Whole Farm Composite</option>
                  {data.fields.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-emerald-200/80">
                    N (kg/ha)
                  </label>
                  <input
                    type="number"
                    required
                    value={nVal}
                    onChange={(e) => setNVal(e.target.value)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-2.5 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-emerald-200/80">
                    P (kg/ha)
                  </label>
                  <input
                    type="number"
                    required
                    value={pVal}
                    onChange={(e) => setPVal(e.target.value)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-2.5 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-emerald-200/80">
                    K (kg/ha)
                  </label>
                  <input
                    type="number"
                    required
                    value={kVal}
                    onChange={(e) => setKVal(e.target.value)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-2.5 py-2 text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-emerald-200/80">
                    Soil pH
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="3"
                    max="10"
                    required
                    value={phVal}
                    onChange={(e) => setPhVal(e.target.value)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-2.5 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-emerald-200/80">
                    Org. Matter (%)
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    required
                    value={omVal}
                    onChange={(e) => setOmVal(e.target.value)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-2.5 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-emerald-200/80">
                    Moisture (%)
                  </label>
                  <input
                    type="number"
                    required
                    value={moistVal}
                    onChange={(e) => setMoistVal(e.target.value)}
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
                  <span>Save Soil Reading</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
