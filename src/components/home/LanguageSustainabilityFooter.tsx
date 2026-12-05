"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Droplets,
  Globe2,
  Leaf,
  Mail,
  MapPin,
  ShieldCheck,
  Sprout,
  X,
} from "lucide-react";
import { AgronovaLogo } from "@/components/ui/AgronovaLogo";

const LANGUAGES = [
  {
    code: "EN",
    name: "English",
    native: "English",
    sample: "Ask about irrigation timing, soil NPK, or crop care.",
    status: "Available Now",
  },
  {
    code: "HI",
    name: "Hindi",
    native: "हिन्दी",
    sample: "फसल, सिंचाई और मिट्टी की सेहत के बारे में पूछें।",
    status: "Available Now",
  },
  {
    code: "BN",
    name: "Bengali",
    native: "বাংলা",
    sample: "ফসল, মাটি ও সেচ সম্পর্কে সহজেই পরামর্শ নিন।",
    status: "Available Now",
  },
];

const SUSTAINABILITY_AREAS = [
  {
    title: "Better Resource Awareness",
    desc: "Monitor soil NPK levels, organic matter, and field history together before planning fertilizer or input applications.",
    icon: Leaf,
  },
  {
    title: "Informed Irrigation Planning",
    desc: "Align irrigation cycles with soil moisture readings and upcoming rainfall probabilities to avoid unnecessary watering.",
    icon: Droplets,
  },
  {
    title: "Data-Driven Crop Management",
    desc: "Keep crop stages, scouting notes, equipment checks, and preliminary leaf screenings organized across every plot.",
    icon: Sprout,
  },
];

export function LanguageSustainabilityFooter({
  isAuthenticated,
}: {
  isAuthenticated: boolean;
}) {
  const [legalModal, setLegalModal] = useState<"privacy" | "terms" | null>(
    null
  );

  return (
    <>
      {/* Section 11: Language & Accessibility */}
      <section className="relative py-20 px-4 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            className="mx-auto max-w-2xl text-center"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#23D18B]/30 bg-[#0B3022]/80 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B7F52A]">
              <Globe2 className="h-3.5 w-3.5" />
              <span>Multilingual Accessibility</span>
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold text-[#F1F7EF] sm:text-4xl">
              Agricultural Intelligence for{" "}
              <span className="bg-gradient-to-r from-[#B7F52A] to-[#23D18B] bg-clip-text text-transparent">
                Every Community.
              </span>
            </h2>
            <p className="mt-3 text-sm text-[#A8C3AE] sm:text-base">
              Make agricultural technology easier to understand with a
              multilingual AI Farming Assistant and preference settings designed
              for accessibility.
            </p>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {LANGUAGES.map((lang, idx) => (
              <motion.div
                key={lang.code}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="rounded-3xl border border-[#23D18B]/22 bg-[#0B3022]/65 p-6 backdrop-blur-xl hover:border-[#B7F52A]/45 transition"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#B7F52A]/35 bg-[#176B3A]/50 font-mono text-xs font-bold text-[#B7F52A]">
                    {lang.code}
                  </span>
                  <span className="rounded-full border border-[#23D18B]/30 bg-[#071F17]/80 px-2.5 py-0.5 text-[10px] font-semibold text-[#23D18B]">
                    {lang.status}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-[#F1F7EF]">
                  {lang.native}{" "}
                  <span className="text-sm font-normal text-[#A8C3AE]">
                    ({lang.name})
                  </span>
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#A8C3AE]">
                  &ldquo;{lang.sample}&rdquo;
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 12: Sustainable Farming Section */}
      <section className="relative py-20 px-4 sm:px-6 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: "url('/images/healthy-green-crops.jpg')" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#071F17] via-[#0B3022]/75 to-[#071F17]"
        />

        <div className="relative z-10 mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            className="mx-auto max-w-2xl text-center"
          >
            <span className="inline-block rounded-full border border-[#23D18B]/30 bg-[#071F17]/80 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#23D18B]">
              Sustainable Stewardship
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold text-[#F1F7EF] sm:text-4xl">
              Growing a Smarter, More{" "}
              <span className="bg-gradient-to-r from-[#B7F52A] to-[#23D18B] bg-clip-text text-transparent">
                Sustainable Tomorrow.
              </span>
            </h2>
          </motion.div>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
            {SUSTAINABILITY_AREAS.map((area, idx) => {
              const Icon = area.icon;
              return (
                <motion.div
                  key={area.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  className="rounded-3xl border border-[#23D18B]/24 bg-[#071F17]/78 p-6 backdrop-blur-2xl hover:border-[#B7F52A]/45 transition"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#B7F52A]/35 bg-[#176B3A]/45 text-[#B7F52A]">
                    <Icon className="h-5.5 w-5.5" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-[#F1F7EF]">
                    {area.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#A8C3AE] sm:text-[13px]">
                    {area.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 13: Final Call-To-Action */}
      <section className="relative py-20 sm:py-24 px-4 sm:px-6 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-35"
          style={{ backgroundImage: "url('/images/aerial-farmland-bg.jpg')" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#071F17] via-[#0B3022]/65 to-[#071F17]"
        />

        <div className="relative z-10 mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            className="rounded-3xl border border-[#B7F52A]/30 bg-[#071F17]/78 p-8 sm:p-12 text-center backdrop-blur-2xl shadow-[0_28px_80px_rgba(0,0,0,0.65),0_0_50px_rgba(183,245,42,0.12)]"
          >
            <h2 className="font-display text-3xl font-extrabold text-[#F1F7EF] sm:text-4xl">
              Your Farm&apos;s Future{" "}
              <span className="bg-gradient-to-r from-[#B7F52A] to-[#23D18B] bg-clip-text text-transparent">
                Starts Here.
              </span>
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-[#A8C3AE] sm:text-base">
              Bring intelligence, insight, and better farm management into your
              everyday agricultural journey.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href={isAuthenticated ? "/dashboard" : "/register"}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#B7F52A] to-[#23D18B] px-7 py-3.5 text-sm font-bold text-[#071F17] shadow-[0_0_30px_rgba(183,245,42,0.34)] hover:brightness-105 transition"
              >
                <span>
                  {isAuthenticated
                    ? "Open Your Farm Dashboard"
                    : "Get Started with AGRONOVA"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex w-full sm:w-auto items-center justify-center rounded-2xl border border-[#23D18B]/35 bg-[#0B3022]/80 px-7 py-3.5 text-sm font-semibold text-[#F1F7EF] hover:border-[#B7F52A]/50 transition"
              >
                Sign In to Your Farm
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section 14: Dark-Green Footer & Contact */}
      <footer
        id="contact"
        className="border-t border-[#23D18B]/18 bg-[#051610] px-4 py-14 sm:px-6"
      >
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
            {/* Brand Column */}
            <div className="lg:col-span-5 space-y-4">
              <AgronovaLogo size="md" showTagline />
              <p className="max-w-sm text-xs leading-relaxed text-[#A8C3AE]">
                Bringing agricultural intelligence and modern technology
                together for smarter farming.
              </p>
              <div className="space-y-1.5 text-xs text-[#A8C3AE]">
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-[#B7F52A]" />
                  <span>support@agronova.in</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-[#23D18B]" />
                  <span>Built for Indian Farms & Agri-Communities</span>
                </div>
              </div>
            </div>

            {/* Platform Links */}
            <div className="lg:col-span-3 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#F1F7EF]">
                Platform
              </h3>
              <ul className="space-y-2 text-xs text-[#A8C3AE]">
                <li>
                  <Link href="/dashboard" className="hover:text-[#B7F52A] transition">
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link href="/crop-doctor" className="hover:text-[#B7F52A] transition">
                    AI Crop Doctor
                  </Link>
                </li>
                <li>
                  <Link href="/fields" className="hover:text-[#B7F52A] transition">
                    Farm Monitoring
                  </Link>
                </li>
                <li>
                  <Link href="/weather" className="hover:text-[#B7F52A] transition">
                    Weather Intelligence
                  </Link>
                </li>
                <li>
                  <Link href="/market" className="hover:text-[#B7F52A] transition">
                    Market Intelligence
                  </Link>
                </li>
              </ul>
            </div>

            {/* Company Links */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#F1F7EF]">
                Company
              </h3>
              <ul className="space-y-2 text-xs text-[#A8C3AE]">
                <li>
                  <a href="#about" className="hover:text-[#B7F52A] transition">
                    About Us
                  </a>
                </li>
                <li>
                  <a href="#technology" className="hover:text-[#B7F52A] transition">
                    Our Technology
                  </a>
                </li>
                <li>
                  <a href="#contact" className="hover:text-[#B7F52A] transition">
                    Contact
                  </a>
                </li>
              </ul>
            </div>

            {/* Account Links */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#F1F7EF]">
                Account
              </h3>
              <ul className="space-y-2 text-xs text-[#A8C3AE]">
                <li>
                  <Link href="/login" className="hover:text-[#B7F52A] transition">
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-[#B7F52A] transition">
                    Register
                  </Link>
                </li>
                <li>
                  <Link href="/forgot-password" className="hover:text-[#B7F52A] transition">
                    Reset Password
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#23D18B]/15 pt-6 text-[11px] text-[#A8C3AE] sm:flex-row">
            <p>© 2026 AGRONOVA. All rights reserved.</p>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => setLegalModal("privacy")}
                className="hover:text-[#B7F52A] transition cursor-pointer"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setLegalModal("terms")}
                className="hover:text-[#B7F52A] transition cursor-pointer"
              >
                Terms of Service
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Privacy / Terms Modal */}
      {legalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-[#23D18B]/30 bg-[#071F17]/95 p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#23D18B]/15 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#B7F52A]" />
                <h3 className="font-display text-base font-bold text-[#F1F7EF]">
                  {legalModal === "privacy"
                    ? "AGRONOVA Privacy Policy"
                    : "AGRONOVA Terms of Service"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="rounded-lg p-1 text-[#A8C3AE] hover:bg-[#176B3A]/25 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#A8C3AE]">
              {legalModal === "privacy" ? (
                <>
                  <p>
                    Farm records, field plots, crop histories, and soil readings
                    created inside AGRONOVA are scoped strictly to your
                    authenticated account.
                  </p>
                  <p>
                    API keys for external AI, weather, and market data services
                    remain strictly server-side and are never exposed to client
                    browsers.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    AI Crop Doctor screenings, soil recommendations, and weather
                    advisories are decision-support tools and not a substitute
                    for certified agronomic or laboratory verification.
                  </p>
                  <p>
                    Demonstration datasets are explicitly labelled whenever live
                    external feeds are not configured.
                  </p>
                </>
              )}
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="rounded-xl bg-[#B7F52A] px-4 py-2 text-xs font-bold text-[#071F17] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
