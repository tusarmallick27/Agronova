"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  History,
  Loader2,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Upload,
} from "lucide-react";
import { useAgronova } from "@/components/providers/AgronovaProvider";
import { DataSourceBadge, GlassCard } from "@/components/ui/GlassCard";
import type { CropAnalysisResult } from "@/types/agronova";
import { cn, formatDateTimeShort } from "@/lib/utils";

const CROP_OPTIONS = [
  "",
  "Wheat",
  "Rice",
  "Corn / Maize",
  "Potato",
  "Onion",
  "Tomato",
  "Soybean",
  "Mustard",
  "Barley",
];

export default function CropDoctorPage() {
  const { data, refreshData } = useAgronova();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [cropSelected, setCropSelected] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeResult, setActiveResult] = useState<CropAnalysisResult | null>(
    data?.analyses[0] || null
  );

  function handleFileChange(file: File | undefined) {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (JPEG, PNG, or WebP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Please choose an image smaller than 5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleAnalyze() {
    if (!previewUrl) {
      setError("Please upload a crop or leaf photo first.");
      return;
    }
    setError(null);
    setAnalyzing(true);
    try {
      const res = await fetch("/api/ai/crop-doctor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageDataUrl: previewUrl,
          cropSelected: cropSelected || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Analysis failed.");
      }
      setActiveResult(json as CropAnalysisResult);
      await refreshData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to analyze image right now."
      );
    } finally {
      setAnalyzing(false);
    }
  }

  const history = data?.analyses || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Stethoscope className="h-5 w-5 text-lime-300" />
            <h1 className="font-display text-2xl font-bold text-white">
              AI Crop Doctor
            </h1>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-emerald-200/75">
            Upload a photograph of an affected crop or leaf for preliminary multimodal screening, symptom breakdown, and prevention guidance.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Upload & Submit Panel */}
        <div className="xl:col-span-5 space-y-5">
          <GlassCard>
            <h2 className="font-display text-base font-semibold text-white">
              1. Upload Crop / Leaf Photograph
            </h2>
            <p className="mt-0.5 text-xs text-emerald-200/70">
              Best results with natural daylight, sharp focus on leaf spots or stems.
            </p>

            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileChange(e.dataTransfer.files?.[0]);
              }}
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 flex min-h-[240px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-emerald-400/30 bg-emerald-950/50 p-4 text-center hover:border-lime-400/60 transition"
            >
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Uploaded crop preview"
                  className="max-h-60 rounded-xl object-contain"
                />
              ) : (
                <>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-lime-400/15 border border-lime-400/30 text-lime-300">
                    <Upload className="h-6 w-6" />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-white">
                    Drop leaf photo here or click to browse
                  </p>
                  <p className="mt-1 text-xs text-emerald-200/65">
                    Supports JPG, PNG, WebP up to 5 MB
                  </p>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files?.[0])}
              />
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-medium text-emerald-100/85">
                2. Select Crop Type (Optional if unknown)
              </label>
              <select
                value={cropSelected}
                onChange={(e) => setCropSelected(e.target.value)}
                className="w-full rounded-xl border border-emerald-400/20 bg-[#061b12] px-3.5 py-2.5 text-xs text-white focus:border-lime-400/50 focus:outline-none"
              >
                <option value="">Auto-detect crop from photo</option>
                {CROP_OPTIONS.filter(Boolean).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {error && (
              <div className="mt-3 rounded-xl border border-red-400/35 bg-red-500/15 px-3 py-2 text-xs text-red-200">
                {error}
              </div>
            )}

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={analyzing || !previewUrl}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-lime-400 to-emerald-400 py-2.5 text-xs font-semibold text-[#05160f] shadow-[0_0_24px_rgba(163,230,53,0.3)] hover:brightness-105 transition cursor-pointer disabled:opacity-45"
              >
                {analyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Analyzing Leaf Tissue...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Analyze with AI Crop Doctor</span>
                  </>
                )}
              </button>
              {previewUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setPreviewUrl(null);
                    setError(null);
                  }}
                  className="rounded-xl border border-emerald-400/20 px-3.5 py-2 text-xs text-emerald-200 hover:bg-emerald-500/10 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </GlassCard>

          {/* Analysis History */}
          <GlassCard>
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-lime-300" />
              <h2 className="font-display text-sm font-semibold text-white">
                Previous Screening History ({history.length})
              </h2>
            </div>
            <div className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1">
              {history.length === 0 ? (
                <p className="text-xs text-emerald-200/65">
                  No previous image analyses recorded yet.
                </p>
              ) : (
                history.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveResult(item)}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-xl border p-2.5 text-left text-xs transition cursor-pointer",
                      activeResult?.id === item.id
                        ? "border-lime-400/45 bg-lime-400/15"
                        : "border-emerald-400/12 bg-emerald-950/50 hover:border-emerald-300/35"
                    )}
                  >
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-white">
                        {item.conditionName}
                      </div>
                      <div className="text-[11px] text-emerald-200/70">
                        {item.identifiedCrop} • {formatDateTimeShort(item.createdAt)}
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-emerald-900/70 px-2 py-0.5 font-mono text-[10px] text-lime-200">
                      {item.confidencePct}%
                    </span>
                  </button>
                ))
              )}
            </div>
          </GlassCard>
        </div>

        {/* Diagnosis Results Panel */}
        <div className="xl:col-span-7">
          <GlassCard className="h-full">
            {analyzing ? (
              <div className="flex min-h-[420px] flex-col items-center justify-center text-center">
                <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-lime-400/40 bg-lime-400/15">
                  <Loader2 className="h-8 w-8 animate-spin text-lime-300" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-white">
                  Inspecting Crop Leaf Morphology...
                </h3>
                <p className="mt-1 max-w-sm text-xs text-emerald-200/75">
                  Checking discoloration, lesion patterns, chlorosis, and visible stress markers via secure server-side AI vision.
                </p>
              </div>
            ) : activeResult ? (
              <motion.div
                key={activeResult.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-emerald-400/15 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <DataSourceBadge
                        isDemo={activeResult.isDemoFallback}
                        label={
                          activeResult.isDemoFallback
                            ? "Demo / Offline Fallback"
                            : `AI Screening • ${activeResult.modelUsed}`
                        }
                      />
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize border",
                          activeResult.severity === "healthy"
                            ? "bg-lime-400/15 text-lime-200 border-lime-400/30"
                            : activeResult.severity === "severe"
                              ? "bg-red-500/20 text-red-200 border-red-400/40"
                              : "bg-amber-500/15 text-amber-200 border-amber-400/30"
                        )}
                      >
                        Severity: {activeResult.severity}
                      </span>
                    </div>
                    <h2 className="mt-2 font-display text-xl font-bold text-white">
                      {activeResult.conditionName}
                    </h2>
                    <p className="text-xs text-emerald-200/80">
                      Identified Crop:{" "}
                      <span className="font-semibold text-lime-200">
                        {activeResult.identifiedCrop}
                      </span>
                    </p>
                  </div>

                  {/* Confidence Gauge Pill */}
                  <div className="rounded-2xl border border-emerald-400/20 bg-emerald-950/65 px-4 py-2.5 text-center">
                    <div className="text-[10px] uppercase tracking-wider text-emerald-200/65">
                      Screening Confidence
                    </div>
                    <div className="font-display text-2xl font-bold text-lime-300 tabular-nums">
                      {activeResult.confidencePct}%
                    </div>
                  </div>
                </div>

                {/* Disclaimer Banner */}
                <div className="flex items-start gap-2.5 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-3.5 text-xs text-amber-100">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300 mt-0.5" />
                  <p className="leading-relaxed">{activeResult.disclaimer}</p>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-emerald-400/15 bg-emerald-950/50 p-4">
                    <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-lime-300">
                      <Camera className="h-3.5 w-3.5" />
                      Observed Visual Symptoms
                    </h3>
                    <ul className="mt-2.5 space-y-2 text-xs text-emerald-50/90">
                      {activeResult.symptoms.map((s, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-lime-400" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-emerald-400/15 bg-emerald-950/50 p-4">
                    <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Recommended Next Steps
                    </h3>
                    <ul className="mt-2.5 space-y-2 text-xs text-emerald-50/90">
                      {activeResult.nextSteps.map((s, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="rounded-2xl border border-emerald-400/15 bg-emerald-950/50 p-4">
                  <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-lime-300">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Prevention Guidance
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-emerald-100/85">
                    {activeResult.prevention.map((p, idx) => (
                      <li key={idx}>• {p}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-emerald-400/20 bg-emerald-900/35 p-4 text-xs">
                  <span className="font-semibold text-white">
                    When to Seek Expert Assistance:{" "}
                  </span>
                  <span className="text-emerald-100/85">
                    {activeResult.seekExpertWhen}
                  </span>
                </div>
              </motion.div>
            ) : (
              <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
                <Stethoscope className="h-10 w-10 text-emerald-300/60" />
                <p className="mt-3 text-sm font-medium text-white">
                  Upload a crop photo to begin AI diagnosis
                </p>
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
