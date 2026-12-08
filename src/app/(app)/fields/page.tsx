"use client";

import React, { useRef, useState } from "react";
import { Loader2, Map as MapIcon, MapPin, Plus, Trash2, X } from "lucide-react";
import { formatAreaParts } from "@/lib/geo";
import type { FocusRequest } from "@/components/map/SatelliteFieldMap";
import { useAgronova } from "@/components/providers/AgronovaProvider";
import { FarmMonitoringMap } from "@/components/dashboard/FarmMonitoringMap";
import { GlassCard } from "@/components/ui/GlassCard";
import type { FieldPlot } from "@/types/agronova";
import { formatDateShort } from "@/lib/utils";

export default function FieldsPage() {
  const { data, refreshData } = useAgronova();
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [cropType, setCropType] = useState("Wheat");
  const [areaHectares, setAreaHectares] = useState("3.5");
  const [soilCondition, setSoilCondition] = useState("Alluvial Loam — Balanced");
  const [moisturePct, setMoisturePct] = useState("58");
  const [healthScore, setHealthScore] = useState("85");
  const [status, setStatus] = useState<FieldPlot["status"]>("active");
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null);
  const mapAnchorRef = useRef<HTMLDivElement>(null);

  if (!data) return null;

  async function handleAddField(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/fields", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          cropType,
          areaHectares: Number(areaHectares) || 2,
          soilCondition,
          moisturePct: Number(moisturePct) || 55,
          healthScore: Number(healthScore) || 85,
          status,
        }),
      });
      if (res.ok) {
        setModalOpen(false);
        setName("");
        await refreshData();
      }
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(f: FieldPlot) {
    await fetch("/api/fields", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: f.id,
        status: f.status === "active" ? "inactive" : "active",
      }),
    });
    await refreshData();
  }

  async function handleDelete(id: string) {
    await fetch(`/api/fields?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await refreshData();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <MapIcon className="h-5 w-5 text-lime-300" />
            <h1 className="font-display text-2xl font-bold text-white">
              Field Monitoring
            </h1>
          </div>
          <p className="mt-1 text-xs text-emerald-200/75">
            Draw field boundaries on satellite imagery for measured areas, or register a plot by hand.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-lime-400 to-emerald-400 px-4 py-2 text-xs font-semibold text-[#05160f] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Register Field</span>
        </button>
      </div>

      <div ref={mapAnchorRef}>
        <FarmMonitoringMap editable focusRequest={focusRequest} />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {data.fields.map((field) => (
          <GlassCard key={field.id} hover>
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-white">
                  {field.name}
                </h3>
                <p className="text-xs text-lime-300">{field.cropType}</p>
                {field.boundary ? (
                  <button
                    onClick={() => {
                      setFocusRequest({ fieldId: field.id, nonce: Date.now() });
                      mapAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                    className="mt-1.5 inline-flex items-center gap-1 rounded-md text-[11px] font-medium text-emerald-200 underline-offset-2 hover:underline cursor-pointer"
                  >
                    <MapPin className="h-3 w-3" /> Show on map
                  </button>
                ) : (
                  <p className="mt-1.5 text-[11px] text-amber-200/80">Not mapped yet</p>
                )}
              </div>
              <button
                onClick={() => toggleStatus(field)}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize cursor-pointer ${
                  field.status === "active"
                    ? "border-lime-400/35 bg-lime-400/15 text-lime-200"
                    : "border-emerald-400/20 bg-emerald-950/60 text-emerald-200/70"
                }`}
              >
                {field.status}
              </button>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-xl border border-emerald-400/15 bg-emerald-950/55 p-2">
                <div className="text-[10px] text-emerald-200/65">Area</div>
                <div className="mt-0.5 font-mono font-semibold text-white">
                  {formatAreaParts(Number(field.areaHectares)).hectares} ha
                </div>
                <div className="text-[10px] text-emerald-200/60">
                  {formatAreaParts(Number(field.areaHectares)).acres} ac
                  {field.boundary ? " · measured" : ""}
                </div>
              </div>
              <div className="rounded-xl border border-emerald-400/15 bg-emerald-950/55 p-2">
                <div className="text-[10px] text-emerald-200/65">Moisture</div>
                <div className="mt-0.5 font-mono font-semibold text-sky-300">
                  {field.moisturePct}%
                </div>
              </div>
              <div className="rounded-xl border border-emerald-400/15 bg-emerald-950/55 p-2">
                <div className="text-[10px] text-emerald-200/65">Health</div>
                <div className="mt-0.5 font-mono font-semibold text-lime-300">
                  {field.healthScore}%
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between text-[11px] text-emerald-200/75">
              <span>{field.soilCondition}</span>
              <span>{formatDateShort(field.lastMonitoredAt)}</span>
            </div>

            <div className="mt-3 flex justify-end border-t border-emerald-400/12 pt-2.5">
              <button
                onClick={() => handleDelete(field.id)}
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
                Register New Field Plot
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-emerald-200 hover:bg-emerald-500/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddField} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block text-emerald-200/80">Field Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Canal Border Plot G"
                  className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-emerald-200/80">Crop</label>
                  <input
                    required
                    value={cropType}
                    onChange={(e) => setCropType(e.target.value)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-emerald-200/80">
                    Area (ha)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={areaHectares}
                    onChange={(e) => setAreaHectares(e.target.value)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3 py-2 text-white"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-emerald-200/80">
                  Soil Condition
                </label>
                <input
                  required
                  value={soilCondition}
                  onChange={(e) => setSoilCondition(e.target.value)}
                  className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-emerald-200/80">
                    Moisture %
                  </label>
                  <input
                    type="number"
                    required
                    value={moisturePct}
                    onChange={(e) => setMoisturePct(e.target.value)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-2.5 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-emerald-200/80">
                    Health Score
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    required
                    value={healthScore}
                    onChange={(e) => setHealthScore(e.target.value)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-2.5 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-emerald-200/80">Status</label>
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as FieldPlot["status"])
                    }
                    className="w-full rounded-xl border border-emerald-400/20 bg-[#061b12] px-2 py-2 text-white"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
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
                  <span>Save Field</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
