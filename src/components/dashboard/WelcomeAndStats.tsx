"use client";

import React, { useEffect, useState } from "react";
import {
  Activity,
  CalendarDays,
  Layers,
  Maximize2,
  Sprout,
  TrendingUp,
} from "lucide-react";
import { useAgronova } from "@/components/providers/AgronovaProvider";
import { DataSourceBadge, GlassCard } from "@/components/ui/GlassCard";
import { cn } from "@/lib/utils";

function AnimatedNumber({
  value,
  decimals = 0,
}: {
  value: number;
  decimals?: number;
}) {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const start = 0;
    const duration = 550;
    const startTime = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(start + (value - start) * eased);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return (
    <span className="tabular-nums">
      {decimals > 0 ? display.toFixed(decimals) : Math.round(display)}
    </span>
  );
}

export function WelcomeAndStats() {
  const { data } = useAgronova();
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().slice(0, 10)
  );

  if (!data) return null;

  const totalFields = data.fields.length;
  const activeFields = data.fields.filter((f) => f.status === "active").length;
  const inactiveFields = totalFields - activeFields;

  const totalArea = data.farm.totalAreaHectares;
  const addedArea = data.farm.addedThisMonthHectares;

  const growingCrops = data.crops.filter((c) => c.status !== "harvested");
  const cropNames = Array.from(new Set(growingCrops.map((c) => c.name)));
  const primarySeason = growingCrops[0]?.season || "Rabi";

  const healthScore = data.healthBreakdown.score;
  const healthClass = data.healthBreakdown.classification;
  const healthDelta = data.healthBreakdown.deltaPct;

  return (
    <div className="space-y-5">
      {/* Welcome Section blended into aerial farmland backdrop */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <DataSourceBadge
              isDemo={data.farm.isDemo}
              label={
                data.farm.isDemo
                  ? "Demonstration Farm Profile"
                  : `${data.farm.name} • Active`
              }
            />
            <span className="text-xs text-emerald-200/75">
              {data.farm.locationName}
            </span>
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]">
            Welcome back, {data.profile.fullName} 👋
          </h1>
          <p className="mt-1 text-sm text-emerald-100/80">
            Here&apos;s what&apos;s happening on your farm today.
          </p>
        </div>

        {/* Date Selector */}
        <div className="flex items-center gap-2 self-start sm:self-auto rounded-2xl agro-glass px-3.5 py-2">
          <CalendarDays className="h-4 w-4 text-lime-300" />
          <input
            type="date"
            aria-label="Select dashboard reference date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-transparent text-xs font-medium text-white focus:outline-none cursor-pointer"
          />
        </div>
      </div>

      {/* Four Main Statistics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1 — Total Fields */}
        <GlassCard hover delay={0.03}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-emerald-200/75">
                Total Fields
              </p>
              <div className="mt-2 font-display text-3xl font-bold text-white">
                <AnimatedNumber value={totalFields} />
              </div>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/15 border border-emerald-400/25 text-lime-300">
              <Layers className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1 rounded-full bg-lime-400/15 px-2.5 py-0.5 font-medium text-lime-200 border border-lime-400/25">
              {activeFields} Active
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-950/70 px-2.5 py-0.5 text-emerald-200/75 border border-emerald-400/15">
              {inactiveFields} Inactive
            </span>
          </div>
        </GlassCard>

        {/* Card 2 — Total Land Area */}
        <GlassCard hover delay={0.07}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-emerald-200/75">
                Total Land Area
              </p>
              <div className="mt-2 flex items-baseline gap-1.5 font-display text-3xl font-bold text-white">
                <AnimatedNumber value={totalArea} decimals={1} />
                <span className="text-base font-medium text-emerald-200/80">
                  ha
                </span>
              </div>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/15 border border-emerald-400/25 text-emerald-300">
              <Maximize2 className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1 text-lime-300 font-medium">
              <TrendingUp className="h-3.5 w-3.5" />+{addedArea.toFixed(1)} ha this month
            </span>
            <span className="text-emerald-200/65">
              {(totalArea * 2.471).toFixed(0)} acres
            </span>
          </div>
        </GlassCard>

        {/* Card 3 — Crops Growing */}
        <GlassCard hover delay={0.11}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-emerald-200/75">
                Crops Growing
              </p>
              <div className="mt-2 flex items-baseline gap-2 font-display text-3xl font-bold text-white">
                <AnimatedNumber value={growingCrops.length} />
                <span className="rounded-md bg-amber-400/15 border border-amber-400/30 px-2 py-0.5 text-[11px] font-semibold text-amber-200">
                  {primarySeason} Season
                </span>
              </div>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-400/15 border border-lime-400/25 text-lime-300">
              <Sprout className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-4 truncate text-xs text-emerald-100/80">
            {cropNames.length > 0 ? cropNames.join(", ") : "No active crops"}
          </p>
        </GlassCard>

        {/* Card 4 — AI Farm Health Score */}
        <GlassCard hover delay={0.15}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-emerald-200/75">
                AI Farm Health Score
              </p>
              <div className="mt-2 flex items-baseline gap-1.5 font-display text-3xl font-bold text-white">
                {healthScore !== null ? (
                  <>
                    <AnimatedNumber value={healthScore} />
                    <span className="text-base font-medium text-emerald-200/70">
                      / 100
                    </span>
                  </>
                ) : (
                  <span className="text-xl text-emerald-200/70">N/A</span>
                )}
              </div>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/15 border border-emerald-400/25 text-lime-300">
              <Activity className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs">
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 font-medium border",
                healthClass === "Excellent" || healthClass === "Good"
                  ? "bg-lime-400/15 text-lime-200 border-lime-400/30"
                  : healthClass === "Average"
                    ? "bg-amber-400/15 text-amber-200 border-amber-400/30"
                    : "bg-red-400/15 text-red-200 border-red-400/30"
              )}
            >
              {healthClass}
              {data.healthBreakdown.isEstimated ? " (Est.)" : ""}
            </span>
            {healthDelta !== null && (
              <span className="text-lime-300 font-medium">
                +{healthDelta}% vs prev
              </span>
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
