"use client";

import React from "react";
import { motion } from "framer-motion";
import { Info, TrendingUp } from "lucide-react";
import { useAgronova } from "@/components/providers/AgronovaProvider";
import { GlassCard } from "@/components/ui/GlassCard";
import { cn } from "@/lib/utils";

export function FieldHealthGauge() {
  const { data } = useAgronova();
  if (!data) return null;

  const { score, classification, deltaPct, isEstimated, methodology, indicators } =
    data.healthBreakdown;

  const displayScore = score ?? 0;
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (Math.min(100, Math.max(0, displayScore)) / 100) * circumference;

  const ringColor =
    displayScore >= 85
      ? "#a3e635"
      : displayScore >= 70
        ? "#34d399"
        : displayScore >= 50
          ? "#fbbf24"
          : "#f87171";

  const tiers = [
    { label: "Excellent", range: "85–100", dot: "bg-lime-400" },
    { label: "Good", range: "70–84", dot: "bg-emerald-400" },
    { label: "Average", range: "50–69", dot: "bg-amber-400" },
    { label: "Poor", range: "< 50", dot: "bg-red-400" },
  ];

  return (
    <GlassCard className="flex flex-col justify-between" delay={0.14}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-semibold text-white">
            Field Health Overview
          </h2>
          <p className="text-xs text-emerald-200/70">
            Composite farm vitality indicator
          </p>
        </div>
        {isEstimated && (
          <span className="rounded-full border border-amber-400/30 bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-200">
            Estimated
          </span>
        )}
      </div>

      {/* Animated Circular Progress Gauge */}
      <div className="my-4 flex flex-col items-center">
        <div className="relative flex h-44 w-44 items-center justify-center">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 160 160">
            <circle
              cx="80"
              cy="80"
              r={radius}
              stroke="rgba(52, 211, 153, 0.14)"
              strokeWidth="12"
              fill="none"
            />
            <motion.circle
              cx="80"
              cy="80"
              r={radius}
              stroke={ringColor}
              strokeWidth="12"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              style={{
                filter: `drop-shadow(0 0 10px ${ringColor}55)`,
              }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-display text-4xl font-bold text-white tabular-nums">
              {score !== null ? displayScore : "N/A"}
            </span>
            <span
              className={cn(
                "mt-0.5 text-xs font-semibold",
                classification === "Excellent" && "text-lime-300",
                classification === "Good" && "text-emerald-300",
                classification === "Average" && "text-amber-300",
                classification === "Poor" && "text-red-300"
              )}
            >
              {classification}
            </span>
          </div>
        </div>

        {/* Tier Legend */}
        <div className="mt-2 grid w-full grid-cols-2 gap-1.5 text-[11px]">
          {tiers.map((tier) => (
            <div
              key={tier.label}
              className={cn(
                "flex items-center justify-between rounded-lg border px-2.5 py-1",
                classification === tier.label
                  ? "border-lime-400/40 bg-lime-400/12 text-white"
                  : "border-emerald-400/10 bg-emerald-950/45 text-emerald-200/70"
              )}
            >
              <span className="flex items-center gap-1.5">
                <span className={cn("h-2 w-2 rounded-full", tier.dot)} />
                {tier.label}
              </span>
              <span className="text-[10px] opacity-75">{tier.range}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Breakdown & Trend */}
      <div className="space-y-2 border-t border-emerald-400/15 pt-3 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-emerald-200/75">vs. Previous Period</span>
          {deltaPct !== null ? (
            <span className="inline-flex items-center gap-1 font-semibold text-lime-300">
              <TrendingUp className="h-3.5 w-3.5" />+{deltaPct}% improvement
            </span>
          ) : (
            <span className="text-emerald-200/60">Insufficient history</span>
          )}
        </div>

        {indicators.slice(0, 3).map((ind) => (
          <div key={ind.label} className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-emerald-100/80">
                {ind.label} ({ind.weight})
              </span>
              <span className="font-mono text-lime-200">{ind.score}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-emerald-950/80">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-lime-400"
                style={{ width: `${ind.score}%` }}
              />
            </div>
          </div>
        ))}

        <p className="flex items-start gap-1.5 pt-1 text-[10px] text-emerald-200/65">
          <Info className="h-3 w-3 shrink-0 mt-0.5" />
          <span>{methodology}</span>
        </p>
      </div>
    </GlassCard>
  );
}
