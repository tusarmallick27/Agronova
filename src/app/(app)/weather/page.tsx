"use client";

import React from "react";
import { CloudSun, Droplets, ShieldAlert, Sprout, Wind } from "lucide-react";
import { WeatherWidget } from "@/components/dashboard/WeatherWidget";
import { useAgronova } from "@/components/providers/AgronovaProvider";
import { GlassCard } from "@/components/ui/GlassCard";

export default function WeatherPage() {
  const { weather } = useAgronova();

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <CloudSun className="h-5 w-5 text-amber-300" />
          <h1 className="font-display text-2xl font-bold text-white">
            Weather Intelligence & Agronomy Advisories
          </h1>
        </div>
        <p className="mt-1 text-xs text-emerald-200/75">
          Configurable farm weather monitoring with practical irrigation, spraying, rainfall, and crop-risk interpretations.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <WeatherWidget />
        </div>

        <div className="xl:col-span-5 space-y-4">
          <GlassCard>
            <h2 className="font-display text-base font-semibold text-white">
              Detailed Field Operations Advisory
            </h2>
            <div className="mt-4 space-y-3 text-xs">
              <div className="flex items-start gap-3 rounded-xl border border-emerald-400/15 bg-emerald-950/55 p-3">
                <Droplets className="h-4.5 w-4.5 shrink-0 text-sky-300 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">
                    Irrigation Readiness:{" "}
                    <span className="text-lime-300">
                      {weather?.insights.irrigationSuitable.status || "—"}
                    </span>
                  </div>
                  <p className="mt-1 text-emerald-100/80">
                    {weather?.insights.irrigationSuitable.reason}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-emerald-400/15 bg-emerald-950/55 p-3">
                <Wind className="h-4.5 w-4.5 shrink-0 text-lime-300 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">
                    Foliar Spraying Window:{" "}
                    <span className="text-lime-300">
                      {weather?.insights.sprayingSuitable.status || "—"}
                    </span>
                  </div>
                  <p className="mt-1 text-emerald-100/80">
                    {weather?.insights.sprayingSuitable.reason}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-emerald-400/15 bg-emerald-950/55 p-3">
                <ShieldAlert className="h-4.5 w-4.5 shrink-0 text-amber-300 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">
                    Crop Weather Risk:{" "}
                    <span className="text-amber-300">
                      {weather?.insights.weatherRisk.level || "—"}
                    </span>
                  </div>
                  <p className="mt-1 text-emerald-100/80">
                    {weather?.insights.weatherRisk.reason}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-emerald-400/15 bg-emerald-950/55 p-3">
                <Sprout className="h-4.5 w-4.5 shrink-0 text-emerald-300 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">Data Attribution</div>
                  <p className="mt-1 text-emerald-200/75">
                    {weather?.sourceLabel || "Checking weather feed..."}
                  </p>
                </div>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
