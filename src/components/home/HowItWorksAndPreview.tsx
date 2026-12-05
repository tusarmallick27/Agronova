"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  CloudSun,
  Compass,
  FlaskConical,
  Layers,
  Maximize2,
  Sprout,
  UserPlus,
} from "lucide-react";

const STEPS = [
  {
    num: "01",
    title: "Create Your Farm Profile",
    desc: "Register your farm and add your agricultural information.",
    icon: UserPlus,
  },
  {
    num: "02",
    title: "Connect Your Farm Data",
    desc: "Add fields, crops, and available soil and weather information.",
    icon: Layers,
  },
  {
    num: "03",
    title: "Explore AI Insights",
    desc: "Use intelligent agricultural tools to understand your farm.",
    icon: Compass,
  },
  {
    num: "04",
    title: "Make Smarter Decisions",
    desc: "Use available insights to plan your agricultural activities.",
    icon: CheckCircle2,
  },
];

export function HowItWorksAndPreview({
  isAuthenticated,
}: {
  isAuthenticated: boolean;
}) {
  return (
    <>
      {/* Section 9: How It Works (4-Step Timeline) */}
      <section
        id="how-it-works"
        className="relative py-20 sm:py-24 px-4 sm:px-6"
      >
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            className="mx-auto max-w-2xl text-center"
          >
            <span className="inline-block rounded-full border border-[#23D18B]/30 bg-[#0B3022]/80 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B7F52A]">
              How It Works
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold text-[#F1F7EF] sm:text-4xl">
              Your Journey Towards{" "}
              <span className="bg-gradient-to-r from-[#B7F52A] to-[#23D18B] bg-clip-text text-transparent">
                Smarter Farming.
              </span>
            </h2>
          </motion.div>

          {/* Horizontal Timeline (Desktop) / Vertical Timeline (Mobile) */}
          <div className="relative mt-14">
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-11 left-[12%] right-[12%] h-0.5 bg-gradient-to-r from-[#23D18B]/20 via-[#B7F52A]/55 to-[#23D18B]/20"
            />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <motion.div
                    key={step.num}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.4, delay: idx * 0.08 }}
                    className="relative flex flex-col items-start lg:items-center lg:text-center rounded-3xl border border-[#23D18B]/20 bg-[#0B3022]/60 p-6 backdrop-blur-xl hover:border-[#B7F52A]/45 transition"
                  >
                    <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#B7F52A]/40 bg-gradient-to-br from-[#176B3A] to-[#071F17] text-[#B7F52A] shadow-[0_0_24px_rgba(183,245,42,0.2)]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="mt-4 font-mono text-[11px] font-bold tracking-widest text-[#23D18B]">
                      STEP {step.num}
                    </span>
                    <h3 className="mt-1.5 font-display text-base font-bold text-[#F1F7EF]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#A8C3AE]">
                      {step.desc}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Section 10: Dashboard Preview Section */}
      <section
        id="dashboard-preview"
        className="relative py-20 sm:py-28 px-4 sm:px-6 overflow-hidden"
      >
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            className="mx-auto max-w-2xl text-center"
          >
            <span className="inline-block rounded-full border border-[#B7F52A]/30 bg-[#0B3022]/85 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B7F52A]">
              Live Product Workspace
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold text-[#F1F7EF] sm:text-4xl">
              One Dashboard.{" "}
              <span className="bg-gradient-to-r from-[#B7F52A] to-[#23D18B] bg-clip-text text-transparent">
                Complete Farm Intelligence.
              </span>
            </h2>
            <p className="mt-3 text-sm text-[#A8C3AE] sm:text-base">
              Bring your farm information, analytics, and agricultural insights
              together in one beautifully connected workspace.
            </p>
          </motion.div>

          {/* 3D Perspective Desktop Dashboard Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
            className="mt-12 [perspective:1400px]"
          >
            <div className="rounded-3xl border border-[#23D18B]/30 bg-[#071F17]/88 p-4 sm:p-6 backdrop-blur-2xl shadow-[0_38px_90px_rgba(0,0,0,0.72),0_0_50px_rgba(35,209,139,0.14)] transition-transform duration-500 lg:[transform:rotateX(3deg)] lg:hover:[transform:rotateX(0deg)]">
              {/* Mockup Window Chrome */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#23D18B]/15 pb-3.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#B7F52A]/85" />
                  <span className="ml-2 font-mono text-[11px] text-[#A8C3AE]">
                    agronova.app/dashboard
                  </span>
                </div>
                <span className="rounded-full border border-amber-400/30 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-medium text-amber-200">
                  Sample Farm Workspace Preview
                </span>
              </div>

              {/* Top 4 KPI Cards Preview */}
              <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                  {
                    label: "Total Fields",
                    val: "6",
                    sub: "5 Active • 1 Inactive",
                    icon: Layers,
                  },
                  {
                    label: "Total Area",
                    val: "42.5 ha",
                    sub: "+3.2 ha this month",
                    icon: Maximize2,
                  },
                  {
                    label: "Crops Growing",
                    val: "6",
                    sub: "Wheat, Rice, Corn, Soy",
                    icon: Sprout,
                  },
                  {
                    label: "AI Farm Health Score",
                    val: "88 / 100",
                    sub: "Excellent (Demo Est.)",
                    icon: Activity,
                  },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div
                      key={kpi.label}
                      className="rounded-2xl border border-[#23D18B]/18 bg-[#0B3022]/65 p-3.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-[#A8C3AE]">
                          {kpi.label}
                        </span>
                        <Icon className="h-4 w-4 text-[#B7F52A]" />
                      </div>
                      <div className="mt-1.5 font-display text-xl font-bold text-[#F1F7EF]">
                        {kpi.val}
                      </div>
                      <div className="mt-1 text-[10px] text-[#23D18B]">
                        {kpi.sub}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Middle Row: Field Map + Field Health Overview + Weather & Soil */}
              <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-12">
                {/* Field Monitoring + Moisture Trend */}
                <div className="lg:col-span-5 rounded-2xl border border-[#23D18B]/18 bg-[#0B3022]/55 p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#F1F7EF]">
                    <span>Soil Moisture Trend</span>
                    <span className="text-[10px] text-[#23D18B]">
                      Sample History
                    </span>
                  </div>
                  <svg
                    viewBox="0 0 320 110"
                    className="mt-3 h-28 w-full overflow-visible"
                  >
                    <defs>
                      <linearGradient id="prevArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#B7F52A" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#23D18B" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0,70 C40,78 75,45 120,38 C165,31 200,52 245,46 C280,41 300,32 320,30 L320,110 L0,110 Z"
                      fill="url(#prevArea)"
                    />
                    <path
                      d="M0,70 C40,78 75,45 120,38 C165,31 200,52 245,46 C280,41 300,32 320,30"
                      fill="none"
                      stroke="#B7F52A"
                      strokeWidth="2.5"
                    />
                  </svg>
                  <div className="mt-2 flex justify-between text-[10px] text-[#A8C3AE]">
                    <span>Nov 19</span>
                    <span>Nov 25</span>
                    <span>Dec 01</span>
                    <span className="text-[#B7F52A] font-semibold">Today: 58%</span>
                  </div>
                </div>

                {/* Field Health Overview + Crop Distribution */}
                <div className="lg:col-span-4 rounded-2xl border border-[#23D18B]/18 bg-[#0B3022]/55 p-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#F1F7EF]">
                    <span>Field Health Overview</span>
                    <span className="text-[10px] text-[#B7F52A]">88 / 100</span>
                  </div>
                  <div className="mt-3 flex items-center gap-4">
                    <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-4 border-[#B7F52A]/80 bg-[#071F17]">
                      <span className="font-display text-lg font-bold text-[#F1F7EF]">
                        88%
                      </span>
                    </div>
                    <div className="space-y-1.5 text-[11px] flex-1">
                      <div className="flex justify-between text-[#F1F7EF]">
                        <span>Crop Distribution</span>
                        <span className="text-[#23D18B]">6 Crops</span>
                      </div>
                      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#071F17]">
                        <div className="w-[30%] bg-[#B7F52A]" />
                        <div className="w-[24%] bg-[#23D18B]" />
                        <div className="w-[18%] bg-amber-400" />
                        <div className="w-[28%] bg-[#176B3A]" />
                      </div>
                      <p className="text-[10px] text-[#A8C3AE]">
                        Wheat 29% • Rice 23% • Corn 15% • Soy/Other
                      </p>
                    </div>
                  </div>
                </div>

                {/* Weather Today + Soil Health + Upcoming Tasks */}
                <div className="lg:col-span-3 space-y-2.5">
                  <div className="rounded-2xl border border-[#23D18B]/18 bg-[#0B3022]/60 p-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 font-semibold text-[#F1F7EF]">
                        <CloudSun className="h-4 w-4 text-amber-300" />
                        Weather Today
                      </span>
                      <span className="font-mono font-bold text-[#B7F52A]">
                        23°C
                      </span>
                    </div>
                    <p className="mt-1 text-[10px] text-[#A8C3AE]">
                      Suitable for irrigation & calm morning spraying
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#23D18B]/18 bg-[#0B3022]/60 p-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 font-semibold text-[#F1F7EF]">
                        <FlaskConical className="h-4 w-4 text-[#23D18B]" />
                        Soil Health Summary
                      </span>
                      <span className="text-[10px] text-[#23D18B]">pH 6.9</span>
                    </div>
                    <p className="mt-1 text-[10px] text-[#A8C3AE]">
                      Upcoming Tasks: CRI Irrigation • Foliar Scouting
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="mt-10 text-center">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#B7F52A] to-[#23D18B] px-8 py-3.5 text-sm font-bold text-[#071F17] shadow-[0_0_32px_rgba(183,245,42,0.34)] hover:brightness-105 hover:scale-[1.02] transition"
            >
              <span>
                {isAuthenticated
                  ? "Explore the Dashboard"
                  : "Explore the Dashboard"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            {!isAuthenticated && (
              <p className="mt-2.5 text-[11px] text-[#A8C3AE]">
                Protected workspace — opens Sign In (with 1-click Demo Farm access)
              </p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
