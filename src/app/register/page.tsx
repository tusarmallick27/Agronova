"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { AgronovaLogo } from "@/components/ui/AgronovaLogo";
import { cn } from "@/lib/utils";

const COMMON_CROPS = [
  "Wheat",
  "Rice",
  "Corn",
  "Soybean",
  "Barley",
  "Mustard",
  "Potato",
  "Onion",
  "Tomato",
  "Cotton",
];

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [location, setLocation] = useState("");
  const [farmName, setFarmName] = useState("");
  const [totalArea, setTotalArea] = useState("12");
  const [selectedCrops, setSelectedCrops] = useState<string[]>(["Wheat", "Rice"]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleCrop(crop: string) {
    setSelectedCrops((prev) =>
      prev.includes(crop) ? prev.filter((c) => c !== crop) : [...prev, crop]
    );
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          password,
          location,
          farmName,
          totalAreaHectares: Number(totalArea) || 5,
          primaryCrops: selectedCrops.length ? selectedCrops : ["Wheat"],
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Registration failed.");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-10">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/images/aerial-farmland-bg.jpg')" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-gradient-to-br from-[#04150e]/85 via-[#072116]/75 to-[#04130c]/92"
      />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-xl rounded-3xl agro-glass p-7 sm:p-8"
      >
        <AgronovaLogo size="lg" showTagline />
        <h1 className="mt-5 font-display text-2xl font-bold text-white">
          Create Your AGRONOVA Farm Profile
        </h1>
        <p className="mt-1 text-xs text-emerald-200/75">
          Personalize your dashboard with your farm location, area, and main crops.
        </p>

        <form onSubmit={handleRegister} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-emerald-100/85">
                Farmer / Manager Name
              </label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Gurpreet Singh"
                className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-emerald-200/40 focus:border-lime-400/50 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-emerald-100/85">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@farm.in"
                className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-emerald-200/40 focus:border-lime-400/50 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-emerald-100/85">
                Password (min 6 chars)
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
                className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-emerald-200/40 focus:border-lime-400/50 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-emerald-100/85">
                Location (District, State)
              </label>
              <input
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Karnal, Haryana"
                className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-emerald-200/40 focus:border-lime-400/50 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-emerald-100/85">
                Farm Name
              </label>
              <input
                required
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                placeholder="e.g., Shivalik Heritage Farm"
                className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-emerald-200/40 focus:border-lime-400/50 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-emerald-100/85">
                Total Farmland Area (Hectares)
              </label>
              <input
                type="number"
                step="0.1"
                min="0.5"
                required
                value={totalArea}
                onChange={(e) => setTotalArea(e.target.value)}
                className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3.5 py-2.5 text-sm text-white focus:border-lime-400/50 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-emerald-100/85">
              Main Crops Grown
            </label>
            <div className="flex flex-wrap gap-2">
              {COMMON_CROPS.map((crop) => {
                const selected = selectedCrops.includes(crop);
                return (
                  <button
                    type="button"
                    key={crop}
                    onClick={() => toggleCrop(crop)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition cursor-pointer",
                      selected
                        ? "border-lime-400/50 bg-lime-400/20 text-lime-200"
                        : "border-emerald-400/20 bg-emerald-950/60 text-emerald-200/75 hover:border-emerald-300/40"
                    )}
                  >
                    {selected && <Check className="h-3 w-3" />}
                    <span>{crop}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-400/35 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-lime-400 to-emerald-400 py-3 text-sm font-semibold text-[#05160f] shadow-[0_0_24px_rgba(163,230,53,0.3)] hover:brightness-105 transition cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <span>Launch My Farm Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-emerald-200/75">
          Already registered?{" "}
          <Link href="/login" className="font-semibold text-lime-300 hover:underline">
            Sign in here
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
