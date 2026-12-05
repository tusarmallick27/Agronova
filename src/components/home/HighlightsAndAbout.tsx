"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  CheckCircle2,
  CloudSun,
  Cpu,
  Leaf,
  MapPin,
  Sprout,
  Stethoscope,
} from "lucide-react";

const HIGHLIGHTS = [
  {
    title: "AI-Powered Crop Insights",
    desc: "Multimodal leaf inspection & preliminary symptom screening",
    icon: Stethoscope,
  },
  {
    title: "Intelligent Farm Monitoring",
    desc: "Track registered fields, crop stages, and irrigation cycles",
    icon: MapPin,
  },
  {
    title: "Weather-Aware Decisions",
    desc: "Spraying windows, rainfall alerts & irrigation readiness",
    icon: CloudSun,
  },
  {
    title: "Agricultural Market Intelligence",
    desc: "Crop-wise & Indian mandi price comparisons in one view",
    icon: BarChart3,
  },
];

const ABOUT_PILLARS = [
  {
    title: "Intelligence Meets Agriculture",
    desc: "Combines multimodal AI leaf screening and multilingual farming guidance with everyday field management.",
    icon: Cpu,
  },
  {
    title: "Data-Driven Farm Decisions",
    desc: "Unifies soil NPK readings, moisture trends, weather conditions, and mandi prices without guesswork.",
    icon: BarChart3,
  },
  {
    title: "Technology for Sustainable Growth",
    desc: "Supports mindful irrigation scheduling and targeted field care tailored to local farm contexts.",
    icon: Leaf,
  },
];

export function HighlightsAndAbout() {
  return (
    <>
      {/* Section 5: Trust and Platform Highlights */}
      <section id="highlights" className="relative z-10 -mt-6 px-4 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.45 }}
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 rounded-3xl border border-[#23D18B]/22 bg-[#0B3022]/70 p-4 sm:p-5 backdrop-blur-2xl shadow-[0_24px_50px_rgba(0,0,0,0.45)]"
          >
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3 rounded-2xl border border-[#23D18B]/12 bg-[#071F17]/55 p-3.5 transition hover:border-[#B7F52A]/35"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#B7F52A]/30 bg-gradient-to-br from-[#176B3A]/60 to-[#071F17] text-[#B7F52A]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-[#F1F7EF]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#A8C3AE]">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Section 6: About AGRONOVA */}
      <section
        id="about"
        className="relative py-20 sm:py-28 px-4 sm:px-6 overflow-hidden"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left: Cinematic Healthy Green Crops Image */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6"
          >
            <div className="group relative overflow-hidden rounded-3xl border border-[#23D18B]/25 bg-[#0B3022]/60 p-2 shadow-[0_28px_60px_rgba(0,0,0,0.55)]">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl">
                <img
                  src="/images/healthy-green-crops.jpg"
                  onError={(e) => {
                    e.currentTarget.src = "/images/aerial-farmland-bg.jpg";
                  }}
                  alt="Healthy green agricultural crops in morning sunlight"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071F17]/90 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#23D18B]/25 bg-[#071F17]/80 p-3.5 backdrop-blur-xl">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#B7F52A]/15 text-[#B7F52A] border border-[#B7F52A]/30">
                      <Sprout className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#F1F7EF]">
                        Built for Indian Agriculture
                      </p>
                      <p className="text-[11px] text-[#A8C3AE]">
                        Rabi • Kharif • Zaid Field Workflows
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#23D18B]/30 bg-[#176B3A]/40 px-2.5 py-1 text-[10px] font-semibold text-[#23D18B]">
                    <CheckCircle2 className="h-3 w-3" /> Connected Platform
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right: About Text & 3 Highlight Pillars */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6 space-y-6"
          >
            <div>
              <span className="inline-block rounded-full border border-[#23D18B]/30 bg-[#0B3022]/80 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B7F52A]">
                About AGRONOVA
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold leading-tight text-[#F1F7EF] sm:text-4xl">
                Redefining the Future of{" "}
                <span className="bg-gradient-to-r from-[#B7F52A] to-[#23D18B] bg-clip-text text-transparent">
                  Farming.
                </span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#A8C3AE] sm:text-base">
                AGRONOVA brings agricultural intelligence into one connected
                platform. By combining artificial intelligence, environmental
                insights, and farm management tools, we help farmers make
                informed decisions and manage their agricultural operations more
                effectively.
              </p>
            </div>

            <div className="space-y-3">
              {ABOUT_PILLARS.map((pillar, idx) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="flex items-start gap-3.5 rounded-2xl border border-[#23D18B]/18 bg-[#0B3022]/55 p-4 backdrop-blur-xl transition hover:border-[#B7F52A]/40 hover:bg-[#0B3022]/80"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#B7F52A]/30 bg-[#176B3A]/45 text-[#B7F52A]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-[#F1F7EF]">
                        {idx + 1}. {pillar.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#A8C3AE]">
                        {pillar.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
