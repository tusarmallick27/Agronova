"use client";

import React from "react";
import { FlaskConical } from "lucide-react";
import { SoilHealthCard } from "@/components/dashboard/SoilHealthCard";
import { SoilMoistureChart } from "@/components/dashboard/SoilMoistureChart";
import { useAgronova } from "@/components/providers/AgronovaProvider";
import { DataSourceBadge, GlassCard } from "@/components/ui/GlassCard";
import { formatDateShort } from "@/lib/utils";

export default function SoilPage() {
  const { data } = useAgronova();
  if (!data) return null;

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <FlaskConical className="h-5 w-5 text-lime-300" />
          <h1 className="font-display text-2xl font-bold text-white">
            Soil Health & Fertility Analytics
          </h1>
        </div>
        <p className="mt-1 text-xs text-emerald-200/75">
          Log lab or Soil Health Card NPK & pH measurements, review recommendations, and track moisture history.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SoilHealthCard />
        <SoilMoistureChart />
      </div>

      <GlassCard>
        <h2 className="font-display text-base font-semibold text-white">
          Recorded Soil Test History ({data.soilTests.length})
        </h2>
        <div className="mt-4 space-y-3">
          {data.soilTests.length === 0 ? (
            <p className="text-xs text-emerald-200/70">
              No soil test records logged yet. Use &quot;Enter Test&quot; above to add your measurements.
            </p>
          ) : (
            data.soilTests.map((test) => (
              <div
                key={test.id}
                className="rounded-2xl border border-emerald-400/15 bg-emerald-950/50 p-4 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white">
                      {test.fieldName || "Farm Composite"}
                    </span>
                    <DataSourceBadge
                      isDemo={test.source === "sample_demo"}
                      label={
                        test.source === "sample_demo"
                          ? "Sample Demo Record"
                          : test.source === "lab_report"
                            ? "Lab Report"
                            : "Manual Entry"
                      }
                    />
                  </div>
                  <span className="text-emerald-200/70">
                    {formatDateShort(test.testedAt)}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-3 sm:grid-cols-6 gap-2 font-mono">
                  <div className="rounded-lg bg-emerald-950/70 p-2">
                    <span className="text-[10px] text-emerald-200/65">N</span>
                    <div className="font-semibold text-white">
                      {test.nitrogenKgHa}
                    </div>
                  </div>
                  <div className="rounded-lg bg-emerald-950/70 p-2">
                    <span className="text-[10px] text-emerald-200/65">P</span>
                    <div className="font-semibold text-white">
                      {test.phosphorusKgHa}
                    </div>
                  </div>
                  <div className="rounded-lg bg-emerald-950/70 p-2">
                    <span className="text-[10px] text-emerald-200/65">K</span>
                    <div className="font-semibold text-white">
                      {test.potassiumKgHa}
                    </div>
                  </div>
                  <div className="rounded-lg bg-emerald-950/70 p-2">
                    <span className="text-[10px] text-emerald-200/65">pH</span>
                    <div className="font-semibold text-lime-200">
                      {test.ph.toFixed(1)}
                    </div>
                  </div>
                  <div className="rounded-lg bg-emerald-950/70 p-2">
                    <span className="text-[10px] text-emerald-200/65">OM</span>
                    <div className="font-semibold text-white">
                      {test.organicMatterPct}%
                    </div>
                  </div>
                  <div className="rounded-lg bg-emerald-950/70 p-2">
                    <span className="text-[10px] text-emerald-200/65">Moist</span>
                    <div className="font-semibold text-sky-300">
                      {test.moisturePct}%
                    </div>
                  </div>
                </div>

                <ul className="mt-3 space-y-1 text-[11px] text-emerald-100/80">
                  {test.recommendations.map((rec, i) => (
                    <li key={i}>• {rec}</li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>
      </GlassCard>
    </div>
  );
}
