"use client";

import React, { useState } from "react";
import { Loader2, Plus, Sprout, Trash2, X } from "lucide-react";
import { useAgronova } from "@/components/providers/AgronovaProvider";
import { DataSourceBadge, GlassCard } from "@/components/ui/GlassCard";
import type { CropRecord } from "@/types/agronova";
import { cn, formatDateShort } from "@/lib/utils";

export default function CropsPage() {
  const { data, refreshData } = useAgronova();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CropRecord | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("Wheat");
  const [variety, setVariety] = useState("");
  const [season, setSeason] = useState<CropRecord["season"]>("Rabi");
  const [stage, setStage] = useState("Vegetative");
  const [fieldId, setFieldId] = useState("");
  const [areaHectares, setAreaHectares] = useState("4.0");
  const [plantedAt, setPlantedAt] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [expectedHarvestAt, setExpectedHarvestAt] = useState(
    new Date(Date.now() + 100 * 86400000).toISOString().slice(0, 10)
  );
  const [healthScore, setHealthScore] = useState("86");
  const [status, setStatus] = useState<CropRecord["status"]>("growing");
  const [notes, setNotes] = useState("");

  if (!data) return null;

  function openNew() {
    setEditing(null);
    setName("Wheat");
    setVariety("");
    setSeason("Rabi");
    setStage("Germination");
    setFieldId(data?.fields[0]?.id || "");
    setAreaHectares("3.5");
    setPlantedAt(new Date().toISOString().slice(0, 10));
    setExpectedHarvestAt(
      new Date(Date.now() + 110 * 86400000).toISOString().slice(0, 10)
    );
    setHealthScore("88");
    setStatus("growing");
    setNotes("");
    setModalOpen(true);
  }

  function openEdit(c: CropRecord) {
    setEditing(c);
    setName(c.name);
    setVariety(c.variety || "");
    setSeason(c.season);
    setStage(c.stage);
    setFieldId(c.fieldId || "");
    setAreaHectares(String(c.areaHectares));
    setPlantedAt(c.plantedAt);
    setExpectedHarvestAt(c.expectedHarvestAt);
    setHealthScore(String(c.healthScore));
    setStatus(c.status);
    setNotes(c.notes || "");
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/crops", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editing?.id,
          name,
          variety,
          season,
          stage,
          fieldId: fieldId || undefined,
          areaHectares: Number(areaHectares) || 1,
          plantedAt,
          expectedHarvestAt,
          healthScore: Number(healthScore) || 85,
          status,
          notes,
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

  async function handleDelete(id: string) {
    await fetch(`/api/crops?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await refreshData();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Sprout className="h-5 w-5 text-lime-300" />
            <h1 className="font-display text-2xl font-bold text-white">
              Crop Management
            </h1>
            <DataSourceBadge
              isDemo={data.farm.isDemo}
              label={data.farm.isDemo ? "Demo Crops" : "Farm Crops"}
            />
          </div>
          <p className="mt-1 text-xs text-emerald-200/75">
            Track growing stages, planting windows, expected harvest dates, and crop health history.
          </p>
        </div>

        <button
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-lime-400 to-emerald-400 px-4 py-2 text-xs font-semibold text-[#05160f] shadow-[0_0_20px_rgba(163,230,53,0.28)] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Crop Batch</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {data.crops.map((crop) => (
          <GlassCard key={crop.id} hover>
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-lime-400/15 border border-lime-400/30 px-2 py-0.5 text-[10px] font-semibold text-lime-200">
                    {crop.season}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize border",
                      crop.status === "growing"
                        ? "bg-emerald-500/15 text-emerald-200 border-emerald-400/30"
                        : crop.status === "attention"
                          ? "bg-amber-500/15 text-amber-200 border-amber-400/30"
                          : "bg-emerald-950/70 text-emerald-200/75 border-emerald-400/20"
                    )}
                  >
                    {crop.status}
                  </span>
                </div>
                <h2 className="mt-2 font-display text-lg font-bold text-white">
                  {crop.name}
                </h2>
                {crop.variety && (
                  <p className="text-xs text-emerald-200/75">{crop.variety}</p>
                )}
              </div>

              <div className="text-right">
                <div className="font-mono text-lg font-bold text-lime-300">
                  {crop.healthScore}%
                </div>
                <div className="text-[10px] text-emerald-200/65">Health</div>
              </div>
            </div>

            <div className="mt-4 space-y-1.5 rounded-xl border border-emerald-400/12 bg-emerald-950/50 p-3 text-xs">
              <div className="flex justify-between">
                <span className="text-emerald-200/65">Field:</span>
                <span className="font-medium text-white">
                  {crop.fieldName || "Unassigned"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-200/65">Stage:</span>
                <span className="font-medium text-lime-200">{crop.stage}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-200/65">Area:</span>
                <span className="font-mono text-white">{crop.areaHectares} ha</span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-200/65">Planted:</span>
                <span>{formatDateShort(crop.plantedAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-200/65">Expected Harvest:</span>
                <span className="text-amber-200">
                  {formatDateShort(crop.expectedHarvestAt)}
                </span>
              </div>
            </div>

            {crop.notes && (
              <p className="mt-2.5 text-[11px] text-emerald-200/75">
                {crop.notes}
              </p>
            )}

            <div className="mt-4 flex items-center justify-end gap-2 border-t border-emerald-400/12 pt-3">
              <button
                onClick={() => openEdit(crop)}
                className="rounded-lg border border-emerald-400/20 px-3 py-1.5 text-xs font-medium text-emerald-100 hover:border-lime-400/40 cursor-pointer"
              >
                Edit Stage / Details
              </button>
              <button
                onClick={() => handleDelete(crop.id)}
                aria-label="Delete crop"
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
          <div className="w-full max-w-lg rounded-2xl agro-popover p-6">
            <div className="flex items-center justify-between border-b border-emerald-400/15 pb-3">
              <h3 className="font-display text-base font-semibold text-white">
                {editing ? "Edit Crop Batch" : "Add New Crop Batch"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-emerald-200 hover:bg-emerald-500/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-emerald-200/80">Crop Name</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-emerald-200/80">Variety</label>
                  <input
                    value={variety}
                    onChange={(e) => setVariety(e.target.value)}
                    placeholder="e.g., HD-3086"
                    className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3 py-2 text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-emerald-200/80">Season</label>
                  <select
                    value={season}
                    onChange={(e) =>
                      setSeason(e.target.value as CropRecord["season"])
                    }
                    className="w-full rounded-xl border border-emerald-400/20 bg-[#061b12] px-2.5 py-2 text-white"
                  >
                    <option value="Rabi">Rabi</option>
                    <option value="Kharif">Kharif</option>
                    <option value="Zaid">Zaid</option>
                    <option value="Perennial">Perennial</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-emerald-200/80">Stage</label>
                  <input
                    required
                    value={stage}
                    onChange={(e) => setStage(e.target.value)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-2.5 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-emerald-200/80">Area (ha)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={areaHectares}
                    onChange={(e) => setAreaHectares(e.target.value)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-2.5 py-2 text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-emerald-200/80">Field</label>
                  <select
                    value={fieldId}
                    onChange={(e) => setFieldId(e.target.value)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-[#061b12] px-3 py-2 text-white"
                  >
                    <option value="">Unassigned</option>
                    {data.fields.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-emerald-200/80">Status</label>
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as CropRecord["status"])
                    }
                    className="w-full rounded-xl border border-emerald-400/20 bg-[#061b12] px-3 py-2 text-white"
                  >
                    <option value="growing">Growing</option>
                    <option value="attention">Needs Attention</option>
                    <option value="planned">Planned</option>
                    <option value="harvested">Harvested</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-emerald-200/80">
                    Planted Date
                  </label>
                  <input
                    type="date"
                    required
                    value={plantedAt}
                    onChange={(e) => setPlantedAt(e.target.value)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-2 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-emerald-200/80">
                    Expected Harvest
                  </label>
                  <input
                    type="date"
                    required
                    value={expectedHarvestAt}
                    onChange={(e) => setExpectedHarvestAt(e.target.value)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-2 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-emerald-200/80">
                    Health (0-100)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    required
                    value={healthScore}
                    onChange={(e) => setHealthScore(e.target.value)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-2 py-2 text-white"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-emerald-200/80">Notes</label>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3 py-2 text-white"
                />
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
                  <span>Save Crop</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
