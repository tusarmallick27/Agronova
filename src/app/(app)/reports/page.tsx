"use client";

import React, { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, Download, FileSpreadsheet } from "lucide-react";
import { useAgronova } from "@/components/providers/AgronovaProvider";
import { CropDistributionDonut } from "@/components/dashboard/CropDistributionDonut";
import { SoilMoistureChart } from "@/components/dashboard/SoilMoistureChart";
import { GlassCard } from "@/components/ui/GlassCard";

export default function ReportsPage() {
  const { data } = useAgronova();

  const fieldHealthData = useMemo(
    () =>
      (data?.fields || []).map((f) => ({
        name: f.name.split("—")[0].trim(),
        health: f.healthScore,
        moisture: f.moisturePct,
      })),
    [data?.fields]
  );

  const waterData = useMemo(
    () =>
      (data?.irrigationSchedules || []).map((i) => ({
        name: i.fieldName.split("—")[0].trim(),
        kiloLiters: Number((i.waterLiters / 1000).toFixed(1)),
      })),
    [data?.irrigationSchedules]
  );

  if (!data) return null;

  function downloadCsvReport() {
    if (!data) return;
    const rows = [
      ["AGRONOVA Farm Performance Report"],
      ["Farm", data.farm.name],
      ["Location", data.farm.locationName],
      ["Total Area (ha)", String(data.farm.totalAreaHectares)],
      ["Data Status", data.farm.isDemo ? "Demonstration Data" : "User Farm Data"],
      [],
      ["Field Name", "Crop", "Area (ha)", "Moisture (%)", "Health Score", "Status"],
      ...data.fields.map((f) => [
        f.name,
        f.cropType,
        String(f.areaHectares),
        String(f.moisturePct),
        String(f.healthScore),
        f.status,
      ]),
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `agronova-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadJsonReport() {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `agronova-snapshot-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-lime-300" />
            <h1 className="font-display text-2xl font-bold text-white">
              Reports & Analytics
            </h1>
          </div>
          <p className="mt-1 text-xs text-emerald-200/75">
            Farm performance summaries, water utilization, crop distribution, and downloadable exports.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={downloadCsvReport}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-lime-400 to-emerald-400 px-3.5 py-2 text-xs font-semibold text-[#05160f] cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Export CSV Report</span>
          </button>
          <button
            onClick={downloadJsonReport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/25 bg-emerald-950/65 px-3.5 py-2 text-xs font-medium text-emerald-100 hover:border-lime-400/45 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <GlassCard>
          <h2 className="font-display text-base font-semibold text-white">
            Field Health & Moisture Comparison
          </h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fieldHealthData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(110, 231, 183, 0.1)"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#9fc0b0", fontSize: 11 }}
                  axisLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: "#9fc0b0", fontSize: 11 }}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(6, 25, 17, 0.94)",
                    border: "1px solid rgba(163, 230, 53, 0.35)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="health" name="Health Score" fill="#a3e635" radius={[4, 4, 0, 0]} />
                <Bar dataKey="moisture" name="Moisture %" fill="#34d399" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard>
          <h2 className="font-display text-base font-semibold text-white">
            Scheduled Water Allocation (kL)
          </h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={waterData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(110, 231, 183, 0.1)"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#9fc0b0", fontSize: 11 }}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fill: "#9fc0b0", fontSize: 11 }}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(6, 25, 17, 0.94)",
                    border: "1px solid rgba(163, 230, 53, 0.35)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="kiloLiters" name="Water (kL)" fill="#38bdf8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <CropDistributionDonut />
        <SoilMoistureChart />
      </div>
    </div>
  );
}
