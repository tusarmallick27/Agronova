"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Stethoscope, Store } from "lucide-react";
import { WelcomeAndStats } from "@/components/dashboard/WelcomeAndStats";
import { FarmMonitoringMap } from "@/components/dashboard/FarmMonitoringMap";
import { FieldHealthGauge } from "@/components/dashboard/FieldHealthGauge";
import { WeatherWidget } from "@/components/dashboard/WeatherWidget";
import { SoilHealthCard } from "@/components/dashboard/SoilHealthCard";
import { UpcomingTasksCard } from "@/components/dashboard/UpcomingTasksCard";
import { SoilMoistureChart } from "@/components/dashboard/SoilMoistureChart";
import { CropDistributionDonut } from "@/components/dashboard/CropDistributionDonut";
import { GlassCard } from "@/components/ui/GlassCard";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Welcome & 4 KPI Cards */}
      <WelcomeAndStats />

      {/* Central Monitoring Row: Large Farmland Visualization + Field Health Circular Gauge */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <FarmMonitoringMap />
        </div>
        <div className="xl:col-span-4">
          <FieldHealthGauge />
        </div>
      </div>

      {/* Weather Intelligence + Soil Health Summary + Upcoming Tasks */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-3">
        <WeatherWidget />
        <SoilHealthCard />
        <UpcomingTasksCard />
      </div>

      {/* Analytics Row: Soil Moisture Trend + Interactive Crop Distribution */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SoilMoistureChart />
        <CropDistributionDonut />
      </div>

      {/* Quick Spotlight Links to AI Crop Doctor & Mandi Market Intelligence */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Link href="/crop-doctor">
          <GlassCard hover className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-lime-400/35 bg-lime-400/15 text-lime-300">
                <Stethoscope className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold text-white">
                  AI Crop Doctor — Leaf & Disease Screening
                </h3>
                <p className="mt-0.5 text-xs text-emerald-200/75">
                  Upload a leaf photo for multimodal symptom screening, prevention tips, and KVK escalation guidance.
                </p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-lime-300" />
          </GlassCard>
        </Link>

        <Link href="/market">
          <GlassCard hover className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-amber-400/35 bg-amber-400/15 text-amber-300">
                <Store className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold text-white">
                  Indian Mandi Market Intelligence
                </h3>
                <p className="mt-0.5 text-xs text-emerald-200/75">
                  Compare crop-wise & APMC mandi min/max/modal rates across Indian states with historical charts.
                </p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-amber-300" />
          </GlassCard>
        </Link>
      </div>
    </div>
  );
}
