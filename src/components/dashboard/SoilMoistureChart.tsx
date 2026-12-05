"use client";

import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Info } from "lucide-react";
import { useAgronova } from "@/components/providers/AgronovaProvider";
import { GlassCard } from "@/components/ui/GlassCard";

export function SoilMoistureChart() {
  const { data } = useAgronova();
  if (!data) return null;

  return (
    <GlassCard delay={0.26} className="flex flex-col justify-between">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-semibold text-white">
            Soil Moisture Trend
          </h2>
          <p className="text-xs text-emerald-200/70">
            Historical & current root-zone moisture percentage
          </p>
        </div>
        <span className="rounded-full border border-emerald-400/20 bg-emerald-950/60 px-2.5 py-0.5 text-[11px] text-emerald-200/80">
          Target: 50%–65%
        </span>
      </div>

      <div className="mt-4 h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data.moistureSeries}
            margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
          >
            <defs>
              <linearGradient id="moistureGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#a3e635" stopOpacity={0.45} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(110, 231, 183, 0.1)"
              vertical={false}
            />
            <XAxis
              dataKey="date"
              tick={{ fill: "#9fc0b0", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={[20, 90]}
              tickFormatter={(v) => `${v}%`}
              tick={{ fill: "#9fc0b0", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(6, 25, 17, 0.94)",
                border: "1px solid rgba(163, 230, 53, 0.35)",
                borderRadius: "12px",
                color: "#f1f8f4",
                fontSize: "12px",
              }}
              formatter={(value) => [`${value ?? 0}%`, "Moisture"]}
            />
            <Legend
              wrapperStyle={{ fontSize: "11px", color: "#9fc0b0", paddingTop: "8px" }}
            />
            <Area
              type="monotone"
              dataKey="historicalMoisture"
              name="Historical Moisture (%)"
              stroke="#34d399"
              strokeWidth={2.5}
              fill="url(#moistureGrad)"
              dot={{ r: 3.5, fill: "#a3e635", strokeWidth: 0 }}
              activeDot={{ r: 6, fill: "#a3e635" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-2 flex items-center gap-1.5 text-[11px] text-emerald-200/65">
        <Info className="h-3.5 w-3.5 shrink-0 text-amber-300" />
        <span>
          {data.hasMoistureForecastModel
            ? "Includes calibrated forecasting model output."
            : "Forecasted moisture curve is omitted because no live soil-moisture forecasting model is connected."}
        </span>
      </p>
    </GlassCard>
  );
}
