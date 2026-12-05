"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Droplets,
  Info,
  MapPin,
  Sprout,
  ThermometerSun,
  X,
} from "lucide-react";
import { useAgronova } from "@/components/providers/AgronovaProvider";
import { DataSourceBadge, GlassCard } from "@/components/ui/GlassCard";
import { cn, formatDateShort } from "@/lib/utils";

export function FarmMonitoringMap({
  initialFieldId,
}: {
  initialFieldId?: string;
}) {
  const { data } = useAgronova();
  const fields = useMemo(() => data?.fields || [], [data?.fields]);

  const [selectedId, setSelectedId] = useState<string | null>(
    initialFieldId || fields[0]?.id || null
  );
  const [popoverOpen, setPopoverOpen] = useState(true);

  const selectedField = useMemo(
    () => fields.find((f) => f.id === selectedId) || fields[0] || null,
    [fields, selectedId]
  );

  function selectField(id: string) {
    setSelectedId(id);
    setPopoverOpen(true);
  }

  return (
    <GlassCard className="relative overflow-hidden p-0" delay={0.1}>
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-400/15 px-5 py-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-base font-semibold text-white">
              Farm Field Monitoring Visualization
            </h2>
            <DataSourceBadge
              isDemo={true}
              label="Simulated Aerial Overlay (Not Live Satellite)"
            />
          </div>
          <p className="mt-0.5 text-xs text-emerald-200/75">
            Select any field zone or marker to inspect crop, moisture, soil condition, and irrigation status.
          </p>
        </div>

        {/* Registered Field Switcher */}
        <div className="flex flex-wrap items-center gap-1.5">
          {fields.map((f) => (
            <button
              key={f.id}
              onClick={() => selectField(f.id)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-[11px] font-medium transition cursor-pointer",
                selectedField?.id === f.id
                  ? "border-lime-400/55 bg-lime-400/20 text-lime-200"
                  : "border-emerald-400/20 bg-emerald-950/60 text-emerald-200/75 hover:border-emerald-300/40"
              )}
            >
              {f.name.split("—")[0].trim()}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Aerial Map Canvas */}
      <div className="relative h-[380px] sm:h-[440px] w-full overflow-hidden bg-[#061c13]">
        <img
          src="/images/aerial-field-map.jpg"
          alt="Aerial orthomosaic visualization of partitioned farm plots"
          className="h-full w-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#05160f]/80 via-transparent to-[#05160f]/35" />

        {/* Interactive SVG Field Boundaries */}
        <svg
          viewBox="0 0 1000 560"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          {fields.map((field) => {
            const isSelected = selectedField?.id === field.id;
            const strokeColor =
              field.healthScore >= 85
                ? "#a3e635"
                : field.healthScore >= 72
                  ? "#34d399"
                  : "#fbbf24";
            return (
              <polygon
                key={field.id}
                points={field.polygonPoints}
                onClick={() => selectField(field.id)}
                className="cursor-pointer transition-all duration-300"
                fill={
                  isSelected
                    ? "rgba(163, 230, 53, 0.24)"
                    : "rgba(16, 185, 129, 0.12)"
                }
                stroke={strokeColor}
                strokeWidth={isSelected ? 3.5 : 1.75}
                strokeDasharray={field.status === "inactive" ? "7 5" : undefined}
              />
            );
          })}
        </svg>

        {/* Interactive Field Markers */}
        {fields.map((field) => {
          const isSelected = selectedField?.id === field.id;
          return (
            <button
              key={field.id}
              onClick={() => selectField(field.id)}
              style={{
                left: `${field.markerX}%`,
                top: `${field.markerY}%`,
              }}
              className={cn(
                "group absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md transition cursor-pointer",
                isSelected
                  ? "z-20 border-lime-300 bg-[#072418]/90 text-lime-200 shadow-[0_0_24px_rgba(163,230,53,0.45)] scale-105"
                  : "z-10 border-emerald-400/35 bg-[#061b12]/80 text-white hover:border-lime-300/60"
              )}
            >
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  field.healthScore >= 85
                    ? "bg-lime-400"
                    : field.healthScore >= 72
                      ? "bg-emerald-400"
                      : "bg-amber-400"
                )}
              />
              <span className="hidden sm:inline">{field.cropType}</span>
              <span className="text-[10px] text-emerald-200/80">
                {field.healthScore}%
              </span>
            </button>
          );
        })}

        {/* Floating Legend (Bottom Left) */}
        <div className="absolute bottom-3 left-3 z-10 hidden sm:flex items-center gap-3 rounded-xl border border-emerald-400/20 bg-[#05160f]/80 px-3 py-2 text-[11px] text-emerald-100/85 backdrop-blur-md">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-lime-400" /> Healthy (85+)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-400" /> Attention
          </span>
          <span className="flex items-center gap-1.5">
            <Droplets className="h-3 w-3 text-sky-300" /> Irrigation Indicator
          </span>
        </div>

        {/* Floating Field Information Popover */}
        <AnimatePresence>
          {selectedField && popoverOpen && (
            <motion.div
              key={selectedField.id}
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.97 }}
              transition={{ duration: 0.2 }}
              className="absolute bottom-3 right-3 z-20 w-[calc(100%-1.5rem)] sm:w-80 rounded-2xl agro-popover p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-lime-300">
                    <MapPin className="h-3 w-3" />
                    <span>{selectedField.status} Field Zone</span>
                  </div>
                  <h3 className="mt-0.5 font-display text-sm font-bold text-white">
                    {selectedField.name}
                  </h3>
                </div>
                <button
                  onClick={() => setPopoverOpen(false)}
                  aria-label="Close field popover"
                  className="rounded-lg p-1 text-emerald-200/70 hover:bg-emerald-500/15 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl border border-emerald-400/15 bg-emerald-950/60 p-2">
                  <span className="text-[10px] text-emerald-200/65">Crop Type</span>
                  <div className="mt-0.5 flex items-center gap-1 font-semibold text-white">
                    <Sprout className="h-3.5 w-3.5 text-lime-300" />
                    <span>{selectedField.cropType}</span>
                  </div>
                </div>
                <div className="rounded-xl border border-emerald-400/15 bg-emerald-950/60 p-2">
                  <span className="text-[10px] text-emerald-200/65">Field Area</span>
                  <div className="mt-0.5 font-semibold text-white">
                    {selectedField.areaHectares} ha
                  </div>
                </div>
                <div className="rounded-xl border border-emerald-400/15 bg-emerald-950/60 p-2">
                  <span className="text-[10px] text-emerald-200/65">Moisture Level</span>
                  <div className="mt-0.5 flex items-center gap-1 font-semibold text-sky-200">
                    <Droplets className="h-3.5 w-3.5 text-sky-300" />
                    <span>{selectedField.moisturePct}%</span>
                  </div>
                </div>
                <div className="rounded-xl border border-emerald-400/15 bg-emerald-950/60 p-2">
                  <span className="text-[10px] text-emerald-200/65">Crop Health</span>
                  <div className="mt-0.5 flex items-center gap-1 font-semibold text-lime-200">
                    <ThermometerSun className="h-3.5 w-3.5 text-lime-300" />
                    <span>{selectedField.healthScore} / 100</span>
                  </div>
                </div>
              </div>

              <div className="mt-2.5 space-y-1 text-[11px] text-emerald-100/80">
                <div className="flex justify-between">
                  <span className="text-emerald-200/65">Soil Condition:</span>
                  <span className="font-medium text-right">
                    {selectedField.soilCondition}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-emerald-200/65">Irrigation:</span>
                  <span className="capitalize font-medium text-lime-200">
                    {selectedField.irrigationStatus}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-emerald-200/65">Last Monitored:</span>
                  <span>{formatDateShort(selectedField.lastMonitoredAt)}</span>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-emerald-400/15 pt-2.5">
                <span className="inline-flex items-center gap-1 text-[10px] text-amber-200/80">
                  <Info className="h-3 w-3" /> Demo map overlay
                </span>
                <Link
                  href="/fields"
                  className="text-xs font-semibold text-lime-300 hover:underline"
                >
                  Manage Fields →
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </GlassCard>
  );
}
