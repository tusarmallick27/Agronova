"use client";

import React, { useMemo, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Sprout } from "lucide-react";
import { useAgronova } from "@/components/providers/AgronovaProvider";
import { DataSourceBadge, GlassCard } from "@/components/ui/GlassCard";
import { cn } from "@/lib/utils";

const CHART_COLORS = [
  "#a3e635",
  "#34d399",
  "#d4a94e",
  "#10b981",
  "#6ee7b7",
  "#4ade80",
];

const STANDARD_CATEGORIES = ["Wheat", "Rice", "Corn", "Soybean", "Barley"];

export function CropDistributionDonut() {
  const { data } = useAgronova();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const slices = useMemo(() => {
    const crops = data?.crops || [];
    const grouped = new Map<
      string,
      { name: string; area: number; items: typeof crops }
    >();

    for (const c of crops) {
      const cat = STANDARD_CATEGORIES.includes(c.name) ? c.name : "Other";
      const existing = grouped.get(cat) || { name: cat, area: 0, items: [] };
      existing.area += c.areaHectares;
      existing.items.push(c);
      grouped.set(cat, existing);
    }

    const total = Array.from(grouped.values()).reduce((s, g) => s + g.area, 0) || 1;
    return Array.from(grouped.values()).map((g, i) => ({
      ...g,
      area: Number(g.area.toFixed(2)),
      pct: Number(((g.area / total) * 100).toFixed(1)),
      color: CHART_COLORS[i % CHART_COLORS.length],
    }));
  }, [data?.crops]);

  const selectedSlice = useMemo(
    () =>
      slices.find((s) => s.name === activeCategory) || slices[0] || null,
    [slices, activeCategory]
  );

  if (!data) return null;

  return (
    <GlassCard delay={0.3} className="flex flex-col justify-between">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-semibold text-white">
            Crop Distribution
          </h2>
          <p className="text-xs text-emerald-200/70">
            Click a crop segment to inspect its fields
          </p>
        </div>
        <DataSourceBadge
          isDemo={data.farm.isDemo}
          label={data.farm.isDemo ? "Demo Crop Records" : "Registered Crops"}
        />
      </div>

      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
        {/* Donut Chart */}
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={slices}
                dataKey="area"
                nameKey="name"
                innerRadius={52}
                outerRadius={82}
                paddingAngle={3}
                onClick={(entry) =>
                  setActiveCategory((entry?.name as string | undefined) || null)
                }
                className="cursor-pointer focus:outline-none"
              >
                {slices.map((slice) => (
                  <Cell
                    key={slice.name}
                    fill={slice.color}
                    stroke={
                      selectedSlice?.name === slice.name
                        ? "#ffffff"
                        : "rgba(5,22,15,0.8)"
                    }
                    strokeWidth={selectedSlice?.name === slice.name ? 2 : 1}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(6, 25, 17, 0.94)",
                  border: "1px solid rgba(163, 230, 53, 0.35)",
                  borderRadius: "12px",
                  color: "#f1f8f4",
                  fontSize: "12px",
                }}
                formatter={(val, name) => [`${val ?? 0} ha`, String(name ?? "")]}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Interactive Legend */}
        <div className="space-y-1.5">
          {slices.map((s) => (
            <button
              key={s.name}
              onClick={() => setActiveCategory(s.name)}
              className={cn(
                "flex w-full items-center justify-between rounded-xl border px-3 py-1.5 text-xs transition cursor-pointer",
                selectedSlice?.name === s.name
                  ? "border-lime-400/45 bg-lime-400/15 text-white"
                  : "border-emerald-400/12 bg-emerald-950/50 text-emerald-100/80 hover:border-emerald-300/35"
              )}
            >
              <span className="flex items-center gap-2 font-medium">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: s.color }}
                />
                {s.name}
              </span>
              <span className="font-mono text-[11px] text-emerald-200">
                {s.area} ha ({s.pct}%)
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Selected Crop Associated Fields */}
      {selectedSlice && (
        <div className="mt-3 rounded-xl border border-emerald-400/15 bg-emerald-950/55 p-3 text-xs">
          <div className="flex items-center gap-1.5 font-semibold text-lime-200">
            <Sprout className="h-3.5 w-3.5" />
            <span>
              {selectedSlice.name} — {selectedSlice.area} ha (
              {selectedSlice.pct}% of farmland)
            </span>
          </div>
          <div className="mt-1.5 space-y-1">
            {selectedSlice.items.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap justify-between text-[11px] text-emerald-100/80"
              >
                <span>
                  {c.fieldName || "Assigned Plot"} •{" "}
                  <span className="text-emerald-200/70">{c.variety || c.name}</span>
                </span>
                <span className="font-mono text-lime-300">
                  Stage: {c.stage}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </GlassCard>
  );
}
