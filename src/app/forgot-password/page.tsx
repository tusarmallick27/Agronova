"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, Mail } from "lucide-react";
import { AgronovaLogo } from "@/components/ui/AgronovaLogo";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    message: string;
    demoResetLink?: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      setResult(json);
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

      <div className="relative z-10 w-full max-w-md rounded-3xl agro-glass p-7">
        <AgronovaLogo size="md" />
        <h1 className="mt-5 font-display text-xl font-bold text-white">
          Reset Your Password
        </h1>
        <p className="mt-1 text-xs text-emerald-200/75">
          Enter your registered email address to generate a secure password reset link.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-300/60" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="farmer@example.in"
              className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 py-2.5 pl-10 pr-4 text-sm text-white focus:border-lime-400/50 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-lime-400 to-emerald-400 py-2.5 text-sm font-semibold text-[#05160f] cursor-pointer"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>Send Reset Link</span>
          </button>
        </form>

        {result && (
          <div className="mt-4 rounded-xl border border-emerald-400/30 bg-emerald-500/15 p-3 text-xs text-emerald-100">
            <p>{result.message}</p>
            {result.demoResetLink && (
              <Link
                href={result.demoResetLink}
                className="mt-2 inline-block font-semibold text-lime-300 underline"
              >
                Open Generated Password Reset Link →
              </Link>
            )}
          </div>
        )}

        <Link
          href="/login"
          className="mt-5 inline-flex items-center gap-1.5 text-xs text-emerald-200/80 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Sign In</span>
        </Link>
      </div>
    </div>
  );
}
