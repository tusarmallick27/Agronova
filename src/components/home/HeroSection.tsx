"use client";

import React from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  CloudSun,
  FlaskConical,
  Sparkles,
  Stethoscope,
  TrendingUp,
} from "lucide-react";

const FLOATING_WIDGETS = [
  {
    title: "AI Crop Intelligence",
    subtitle: "Crop health insights",
    badge: "AI Leaf Screening",
    icon: Stethoscope,
    position: "lg:top-6 lg:-left-4",
    delay: 0.15,
    floatY: [0, -8, 0],
  },
  {
    title: "Weather Intelligence",
    subtitle: "Weather conditions",
    badge: "5-Day Spraying Window",
    icon: CloudSun,
    position: "lg:top-4 lg:-right-2",
    delay: 0.25,
    floatY: [0, 8, 0],
  },
  {
    title: "Smart Soil Insights",
    subtitle: "Soil health monitoring",
    badge: "NPK • pH • Moisture",
    icon: FlaskConical,
    position: "lg:bottom-12 lg:-left-2",
    delay: 0.35,
    floatY: [0, 7, 0],
  },
  {
    title: "Market Intelligence",
    subtitle: "Explore agricultural prices",
    badge: "Indian Mandi Feeds",
    icon: TrendingUp,
    position: "lg:bottom-8 lg:-right-4",
    delay: 0.45,
    floatY: [0, -7, 0],
  },
];

export function HeroSection({
  isAuthenticated,
}: {
  isAuthenticated: boolean;
}) {
  const { scrollY } = useScroll();
  const bgY = useTransform(scrollY, [0, 700], [0, 95]);

  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center overflow-hidden pt-28 pb-20 sm:pt-32 sm:pb-24"
    >
      {/* Cinematic Aerial Farmland Background with Subtle Parallax */}
      <motion.div
        aria-hidden="true"
        style={{ y: bgY }}
        className="pointer-events-none absolute -inset-x-0 -top-12 -bottom-24 z-0"
      >
        <div
          className="h-full w-full scale-105 bg-cover bg-center"
          style={{ backgroundImage: "url('/images/aerial-farmland-bg.jpg')" }}
        />
      </motion.div>

      {/* Layered Deep Forest-Green & Emerald Atmospheric Gradients */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(circle at 50% 35%, rgba(23, 107, 58, 0.24) 0%, rgba(11, 48, 34, 0.72) 55%, rgba(7, 31, 23, 0.96) 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-44 bg-gradient-to-t from-[#071F17] via-[#071F17]/80 to-transparent"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="relative mx-auto max-w-4xl py-6 lg:py-14">
          {/* Floating Glassmorphism Widgets (Desktop Orbit) */}
          <div className="hidden lg:block">
            {FLOATING_WIDGETS.map((card) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    y: card.floatY,
                  }}
                  transition={{
                    opacity: { duration: 0.5, delay: card.delay },
                    scale: { duration: 0.5, delay: card.delay },
                    y: {
                      duration: 5.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: card.delay,
                    },
                  }}
                  className={`absolute ${card.position} z-20 w-56 rounded-2xl border border-[#23D18B]/28 bg-[#071F17]/70 p-3.5 backdrop-blur-xl shadow-[0_18px_40px_rgba(0,0,0,0.45),0_0_24px_rgba(35,209,139,0.12)]`}
                >
                  <div className="flex items-start gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#B7F52A]/35 bg-gradient-to-br from-[#176B3A]/60 to-[#0B3022] text-[#B7F52A]">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#F1F7EF]">
                        {card.title}
                      </p>
                      <p className="text-[11px] text-[#A8C3AE]">
                        {card.subtitle}
                      </p>
                      <span className="mt-1.5 inline-block rounded-full border border-[#23D18B]/25 bg-[#0B3022]/80 px-2 py-0.5 text-[10px] font-medium text-[#23D18B]">
                        {card.badge}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Center Hero Typography & CTAs */}
          <div className="mx-auto max-w-2xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 rounded-full border border-[#B7F52A]/35 bg-[#0B3022]/70 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#B7F52A] backdrop-blur-md shadow-[0_0_24px_rgba(183,245,42,0.18)]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>AGRONOVA • THE INTELLIGENCE BEHIND EVERY HARVEST</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="mt-6 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-[#F1F7EF] sm:text-6xl lg:text-[64px] drop-shadow-[0_6px_28px_rgba(0,0,0,0.5)]"
            >
              Farming{" "}
              <span className="bg-gradient-to-r from-[#B7F52A] via-[#7ef768] to-[#23D18B] bg-clip-text text-transparent">
                Smarter.
              </span>
              <br />
              Growing{" "}
              <span className="bg-gradient-to-r from-[#23D18B] to-[#B7F52A] bg-clip-text text-transparent">
                Stronger.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16 }}
              className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[#A8C3AE] sm:text-base"
            >
              Meet AGRONOVA — your intelligent farming companion. Harness
              AI-powered crop insights, real-time weather intelligence, soil
              analytics, and agricultural market information to make smarter
              decisions for every harvest.
            </motion.p>

            {/* Primary & Secondary Hero Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24 }}
              className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
            >
              <Link
                href={isAuthenticated ? "/dashboard" : "#features"}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#B7F52A] to-[#23D18B] px-7 py-3.5 text-sm font-bold text-[#071F17] shadow-[0_0_32px_rgba(183,245,42,0.34)] hover:brightness-105 hover:scale-[1.02] transition"
              >
                <span>Explore AGRONOVA</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#technology"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl border border-[#23D18B]/35 bg-[#0B3022]/70 px-7 py-3.5 text-sm font-semibold text-[#F1F7EF] backdrop-blur-xl hover:border-[#B7F52A]/55 hover:bg-[#176B3A]/40 transition"
              >
                <span>Discover Our Technology</span>
              </a>
            </motion.div>

            {/* Responsive Floating Cards Grid for Mobile & Tablet */}
            <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:hidden">
              {FLOATING_WIDGETS.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="flex items-center gap-3 rounded-2xl border border-[#23D18B]/25 bg-[#071F17]/75 p-3.5 text-left backdrop-blur-xl"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#B7F52A]/35 bg-[#176B3A]/45 text-[#B7F52A]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#F1F7EF]">
                        {card.title}
                      </p>
                      <p className="text-[11px] text-[#A8C3AE]">
                        {card.subtitle}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Animated Scroll Indicator */}
      <motion.a
        href="#highlights"
        aria-label="Scroll to platform highlights"
        animate={{ y: [0, 7, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 flex flex-col items-center gap-1 text-[11px] font-medium text-[#A8C3AE] hover:text-[#B7F52A] transition"
      >
        <span>Scroll to explore</span>
        <ChevronDown className="h-4 w-4 text-[#B7F52A]" />
      </motion.a>
    </section>
  );
}
