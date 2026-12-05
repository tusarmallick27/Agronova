"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Loader2, Lock, Mail, Sparkles } from "lucide-react";
import { AgronovaLogo } from "@/components/ui/AgronovaLogo";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Sign in failed.");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin() {
    setError(null);
    setDemoLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ demo: true }),
      });
      if (!res.ok) throw new Error("Unable to launch demo session.");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Demo login failed.");
    } finally {
      setDemoLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-10">
      {/* Aerial background */}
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
        className="relative z-10 w-full max-w-md rounded-3xl agro-glass p-7 sm:p-8"
      >
        <div className="mb-6">
          <AgronovaLogo size="lg" showTagline />
          <h1 className="mt-5 font-display text-2xl font-bold text-white">
            Sign in to your Farm Intelligence
          </h1>
          <p className="mt-1 text-xs text-emerald-200/75">
            Access live field monitoring, AI Crop Doctor, weather insights, and mandi market prices.
          </p>
        </div>

        {/* 1-Click Demo Access */}
        <button
          type="button"
          onClick={handleDemoLogin}
          disabled={demoLoading || loading}
          className="mb-5 flex w-full items-center justify-center gap-2 rounded-2xl border border-lime-400/45 bg-gradient-to-r from-lime-400/20 via-emerald-500/25 to-lime-400/20 px-4 py-3 text-xs font-semibold text-lime-200 hover:border-lime-300/70 hover:brightness-110 transition cursor-pointer"
        >
          {demoLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4 text-lime-300" />
          )}
          <span>Enter Demo Dashboard (Sample Farm — Ludhiana, Punjab)</span>
        </button>

        <div className="relative mb-5 flex items-center justify-center">
          <div className="h-px w-full bg-emerald-400/15" />
          <span className="bg-[#072015] px-3 text-[11px] uppercase tracking-wider text-emerald-200/55">
            Or Sign In
          </span>
          <div className="h-px w-full bg-emerald-400/15" />
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-emerald-100/85">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-300/60" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="farmer@example.in"
                className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-emerald-200/40 focus:border-lime-400/50 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-medium text-emerald-100/85">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-[11px] text-lime-300 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-300/60" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-emerald-200/40 focus:border-lime-400/50 focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-400/35 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || demoLoading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-lime-400 to-emerald-400 py-2.5 text-sm font-semibold text-[#05160f] shadow-[0_0_24px_rgba(163,230,53,0.3)] hover:brightness-105 transition cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-emerald-200/75">
          New to AGRONOVA?{" "}
          <Link
            href="/register"
            className="font-semibold text-lime-300 hover:underline"
          >
            Register your farm
          </Link>
        </p>
        <p className="mt-2 text-center text-[11px] text-emerald-200/50">
          Demo credentials: <code>demo@agronova.in</code> / <code>Agronova@2026</code>
        </p>
      </motion.div>
    </div>
  );
}
