"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import { AgronovaLogo } from "@/components/ui/AgronovaLogo";

function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to reset password.");
      setDone(true);
      setTimeout(() => router.push("/login"), 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reset failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative z-10 w-full max-w-md rounded-3xl agro-glass p-7">
      <AgronovaLogo size="md" />
      <h1 className="mt-5 font-display text-xl font-bold text-white">
        Set New Password
      </h1>
      {done ? (
        <div className="mt-4 rounded-xl border border-lime-400/35 bg-lime-500/15 p-3 text-xs text-lime-200">
          Password updated successfully! Redirecting to login...
        </div>
      ) : (
        <form onSubmit={handleReset} className="mt-5 space-y-4">
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-300/60" />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New password (min 6 chars)"
              className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 py-2.5 pl-10 pr-4 text-sm text-white focus:border-lime-400/50 focus:outline-none"
            />
          </div>
          {error && (
            <div className="rounded-xl border border-red-400/35 bg-red-500/15 px-3 py-2 text-xs text-red-200">
              {error}
            </div>
          )}
          <button
            type="submit"
            disabled={loading || !token}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-lime-400 to-emerald-400 py-2.5 text-sm font-semibold text-[#05160f] cursor-pointer disabled:opacity-50"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>Update Password</span>
          </button>
        </form>
      )}
      <Link
        href="/login"
        className="mt-4 inline-block text-xs text-emerald-200/80 hover:text-white"
      >
        Back to Sign In
      </Link>
    </div>
  );
}

export default function ResetPasswordPage() {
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
      <Suspense fallback={<div className="text-sm text-emerald-100">Loading...</div>}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
