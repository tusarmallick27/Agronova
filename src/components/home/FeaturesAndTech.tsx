"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  CloudSun,
  FlaskConical,
  MapPin,
  ScanLine,
  Sparkles,
  Sprout,
  Stethoscope,
  TrendingUp,
} from "lucide-react";

const FEATURES = [
  {
    title: "AI Crop Doctor",
    desc: "Analyze crop images to identify potential diseases, visible symptoms, and recommended next steps.",
    cta: "Explore AI Crop Doctor",
    href: "/crop-doctor",
    icon: ScanLine,
    tag: "Multimodal Vision",
  },
  {
    title: "Smart Farm Monitoring",
    desc: "Monitor your registered fields, crop conditions, and farm activities from one intelligent dashboard.",
    cta: "Explore Monitoring",
    href: "/fields",
    icon: MapPin,
    tag: "Plot Intelligence",
  },
  {
    title: "Weather Intelligence",
    desc: "Understand weather conditions, rainfall forecasts, humidity, and farming-related weather risks.",
    cta: "Explore Weather",
    href: "/weather",
    icon: CloudSun,
    tag: "Spraying & Irrigation",
  },
  {
    title: "Soil Health Analytics",
    desc: "Track soil readings, nutrient information, moisture levels, and soil management recommendations.",
    cta: "Explore Soil Health",
    href: "/soil",
    icon: Sprout,
    tag: "NPK & pH Tracking",
  },
  {
    title: "Agricultural Market Intelligence",
    desc: "Compare available crop prices across agricultural markets and make more informed selling decisions.",
    cta: "Explore Market Prices",
    href: "/market",
    icon: TrendingUp,
    tag: "Mandi Comparison",
  },
  {
    title: "AI Farming Assistant",
    desc: "Get accessible agricultural guidance and answers to farming questions through an AI-powered assistant.",
    cta: "Meet AI Assistant",
    href: "/dashboard",
    icon: Bot,
    tag: "EN • हिन्दी • বাংলা",
  },
];

export function FeaturesAndTech() {
  return (
    <>
      {/* Section 7: Core Features */}
      <section id="features" className="relative py-20 sm:py-24 px-4 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            className="mx-auto max-w-2xl text-center"
          >
            <span className="inline-block rounded-full border border-[#23D18B]/30 bg-[#0B3022]/80 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B7F52A]">
              Core Platform Capabilities
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold text-[#F1F7EF] sm:text-4xl">
              Everything Your Farm Needs.{" "}
              <span className="bg-gradient-to-r from-[#B7F52A] to-[#23D18B] bg-clip-text text-transparent">
                One Intelligent Platform.
              </span>
            </h2>
            <p className="mt-3 text-sm text-[#A8C3AE] sm:text-base">
              Powerful agricultural tools designed to bring clarity,
              intelligence, and control to modern farming.
            </p>
          </motion.div>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                >
                  <Link
                    href={feat.href}
                    className="group relative flex h-full flex-col justify-between rounded-3xl border border-[#23D18B]/20 bg-gradient-to-br from-[#0B3022]/78 via-[#071F17]/82 to-[#071F17]/92 p-6 backdrop-blur-2xl transition-all duration-300 hover:-translate-y-1.5 hover:border-[#B7F52A]/45 hover:shadow-[0_24px_54px_-12px_rgba(0,0,0,0.65),0_0_28px_-6px_rgba(183,245,42,0.22)]"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#B7F52A]/35 bg-gradient-to-br from-[#176B3A]/65 to-[#071F17] text-[#B7F52A] shadow-[0_0_20px_rgba(183,245,42,0.16)] group-hover:scale-105 transition-transform">
                          <Icon className="h-5.5 w-5.5" />
                        </div>
                        <span className="rounded-full border border-[#23D18B]/25 bg-[#071F17]/75 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#23D18B]">
                          {feat.tag}
                        </span>
                      </div>

                      <h3 className="mt-5 font-display text-lg font-bold text-[#F1F7EF] group-hover:text-[#B7F52A] transition-colors">
                        {feat.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#A8C3AE] sm:text-[13px]">
                        {feat.desc}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center gap-2 border-t border-[#23D18B]/12 pt-4 text-xs font-semibold text-[#B7F52A]">
                      <span>{feat.cta}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1.5" />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 8: AI Technology Section */}
      <section
        id="technology"
        className="relative py-20 sm:py-28 px-4 sm:px-6 overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#0B3022]/35 to-transparent"
        />

        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              className="lg:col-span-5 space-y-5"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B7F52A]/35 bg-[#0B3022]/85 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B7F52A]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>AGRONOVA AI Engine</span>
              </span>
              <h2 className="font-display text-3xl font-bold leading-tight text-[#F1F7EF] sm:text-4xl">
                Intelligence That Works{" "}
                <span className="bg-gradient-to-r from-[#B7F52A] to-[#23D18B] bg-clip-text text-transparent">
                  With Nature.
                </span>
              </h2>
              <p className="text-sm leading-relaxed text-[#A8C3AE] sm:text-base">
                From identifying potential crop problems to understanding
                agricultural conditions, AGRONOVA brings useful intelligence
                closer to the farmer — always transparent about preliminary
                screening versus expert verification.
              </p>

              <div className="space-y-2.5 text-xs text-[#F1F7EF]/90">
                <div className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-[#B7F52A]" />
                  <span>
                    Server-side multimodal leaf image screening with symptom & prevention steps
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-[#23D18B]" />
                  <span>
                    Context-aware AI Assistant in English, हिन्दी, and বাংলা
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-[#B7F52A]" />
                  <span>
                    Deterministic soil NPK/pH & weather spraying window analysis
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  href="/crop-doctor"
                  className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#B7F52A] to-[#23D18B] px-6 py-3 text-xs font-bold text-[#071F17] shadow-[0_0_28px_rgba(183,245,42,0.3)] hover:brightness-105 transition"
                >
                  <Stethoscope className="h-4 w-4" />
                  <span>Discover AI Crop Doctor</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>

            {/* Right: Central Glassmorphism AI Interface Mockup + Surrounding Cards */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-7 relative"
            >
              <div className="relative rounded-3xl border border-[#23D18B]/30 bg-[#071F17]/82 p-5 sm:p-6 backdrop-blur-2xl shadow-[0_28px_70px_rgba(0,0,0,0.65),0_0_40px_rgba(35,209,139,0.12)]">
                {/* Mockup Top Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#23D18B]/15 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#B7F52A]/15 text-[#B7F52A] border border-[#B7F52A]/30">
                      <ScanLine className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#F1F7EF]">
                        AI Crop Leaf Screening Interface
                      </p>
                      <p className="text-[10px] text-[#A8C3AE]">
                        Interface Preview • Simulated Visual Demonstration
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-amber-400/35 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-medium text-amber-200">
                    Illustrative UI Preview
                  </span>
                </div>

                {/* Leaf Analysis Visual + Scanning Beam */}
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12">
                  <div className="relative sm:col-span-5 overflow-hidden rounded-2xl border border-[#23D18B]/25 bg-[#0B3022]/80 min-h-[190px]">
                    <img
                      src="/images/healthy-green-crops.jpg"
                      onError={(e) => {
                        e.currentTarget.src = "/images/aerial-field-map.jpg";
                      }}
                      alt="Sample crop leaf inspection preview"
                      className="h-full w-full object-cover opacity-80"
                    />
                    {/* Subtle animated scanning line */}
                    <motion.div
                      animate={{ top: ["10%", "85%", "10%"] }}
                      transition={{
                        duration: 3.6,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="absolute inset-x-2 h-0.5 bg-gradient-to-r from-transparent via-[#B7F52A] to-transparent shadow-[0_0_12px_#B7F52A]"
                    />
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 rounded-xl bg-[#071F17]/85 px-2.5 py-1.5 text-[10px] text-[#B7F52A] backdrop-blur-md border border-[#B7F52A]/25">
                      Scanning foliar surface patterns...
                    </div>
                  </div>

                  {/* Structured Output Preview */}
                  <div className="sm:col-span-7 space-y-2.5 text-xs">
                    <div className="rounded-xl border border-[#23D18B]/20 bg-[#0B3022]/65 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase tracking-wider text-[#A8C3AE]">
                          Preliminary Screening Result
                        </span>
                        <span className="rounded bg-[#B7F52A]/15 px-2 py-0.5 text-[10px] font-semibold text-[#B7F52A]">
                          Example Output
                        </span>
                      </div>
                      <p className="mt-1 font-display text-sm font-bold text-[#F1F7EF]">
                        Early Leaf Chlorosis Check
                      </p>
                      <p className="mt-1 text-[11px] text-[#A8C3AE]">
                        Highlights visual symptoms, non-certain confidence score,
                        preventive guidance, and when to consult a KVK agronomist.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="rounded-xl border border-[#23D18B]/18 bg-[#0B3022]/55 p-2.5">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#23D18B]">
                          <FlaskConical className="h-3.5 w-3.5" />
                          <span>Soil Analytics</span>
                        </div>
                        <p className="mt-1 text-[10px] text-[#A8C3AE]">
                          NPK & pH balance checks from logged soil tests
                        </p>
                      </div>

                      <div className="rounded-xl border border-[#23D18B]/18 bg-[#0B3022]/55 p-2.5">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#B7F52A]">
                          <CloudSun className="h-3.5 w-3.5" />
                          <span>Weather Advisory</span>
                        </div>
                        <p className="mt-1 text-[10px] text-[#A8C3AE]">
                          Rain probability & wind drift spraying check
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 rounded-xl border border-[#B7F52A]/25 bg-[#176B3A]/25 p-2.5">
                      <Bot className="h-4 w-4 shrink-0 text-[#B7F52A]" />
                      <p className="text-[11px] text-[#F1F7EF]/90">
                        AI Assistant Preview: &ldquo;Ideal calm spraying window
                        early morning; verify lower leaves before treatment.&rdquo;
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
