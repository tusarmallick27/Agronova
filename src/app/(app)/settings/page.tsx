"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, LogOut, Save, Settings } from "lucide-react";
import { useAgronova } from "@/components/providers/AgronovaProvider";
import { GlassCard } from "@/components/ui/GlassCard";
import type { LanguageCode } from "@/types/agronova";

export default function SettingsPage() {
  const router = useRouter();
  const { data, refreshData, refreshWeather } = useAgronova();

  const [fullName, setFullName] = useState(data?.profile.fullName || "");
  const [role, setRole] = useState(data?.profile.role || "Farm Owner");
  const [phone, setPhone] = useState(data?.profile.phone || "");
  const [language, setLanguage] = useState<LanguageCode>(
    data?.profile.preferredLanguage || "en"
  );
  const [farmName, setFarmName] = useState(data?.farm.name || "");
  const [locationName, setLocationName] = useState(
    data?.farm.locationName || ""
  );
  const [totalArea, setTotalArea] = useState(
    String(data?.farm.totalAreaHectares || 5)
  );
  const [notifPrefs, setNotifPrefs] = useState(
    data?.profile.notificationPrefs || {
      weather: true,
      tasks: true,
      cropHealth: true,
      irrigation: true,
      market: true,
    }
  );
  const [reducedMotion, setReducedMotion] = useState(
    data?.profile.themePrefs?.reducedMotion || false
  );

  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  if (!data) return null;

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedBanner(false);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: {
            fullName,
            role,
            phone,
            location: locationName,
            preferredLanguage: language,
            notificationPrefs: notifPrefs,
            themePrefs: {
              ...data?.profile.themePrefs,
              reducedMotion,
            },
          },
          farm: {
            name: farmName,
            locationName,
            totalAreaHectares: Number(totalArea) || data?.farm.totalAreaHectares,
          },
        }),
      });
      if (res.ok) {
        await refreshData();
        await refreshWeather(locationName);
        setSavedBanner(true);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleSignOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-lime-300" />
            <h1 className="font-display text-2xl font-bold text-white">
              Farm & Account Settings
            </h1>
          </div>
          <p className="mt-1 text-xs text-emerald-200/75">
            Manage personal profile, farm metadata, preferred language, alert preferences, and accessibility.
          </p>
        </div>

        <button
          onClick={handleSignOut}
          className="inline-flex items-center gap-1.5 rounded-xl border border-red-400/35 bg-red-500/15 px-4 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/25 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <GlassCard className="space-y-4">
          <h2 className="font-display text-base font-semibold text-white">
            Personal & Language Profile
          </h2>
          <div className="grid gap-3 text-xs sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-emerald-200/80">Full Name</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-emerald-200/80">Role</label>
              <input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-emerald-200/80">Phone</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-emerald-200/80">
                Preferred Assistant Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="w-full rounded-xl border border-emerald-400/20 bg-[#061b12] px-3 py-2 text-white"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="bn">বাংলা (Bengali)</option>
              </select>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="space-y-4">
          <h2 className="font-display text-base font-semibold text-white">
            Farm Configuration
          </h2>
          <div className="grid gap-3 text-xs sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-emerald-200/80">Farm Name</label>
              <input
                required
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-emerald-200/80">
                Location (District, State)
              </label>
              <input
                required
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-emerald-200/80">
                Total Area (Hectares)
              </label>
              <input
                type="number"
                step="0.1"
                required
                value={totalArea}
                onChange={(e) => setTotalArea(e.target.value)}
                className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3 py-2 text-white"
              />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="space-y-3">
          <h2 className="font-display text-base font-semibold text-white">
            Notification Channels
          </h2>
          <div className="space-y-2 text-xs">
            {(
              [
                ["weather", "Weather & Spraying Window Alerts"],
                ["irrigation", "Smart Irrigation Moisture Triggers"],
                ["cropHealth", "Crop Health & Pest Advisories"],
                ["tasks", "Upcoming Farm Task Reminders"],
                ["market", "Mandi Market Price Updates"],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center justify-between rounded-xl border border-emerald-400/12 bg-emerald-950/50 px-3 py-2.5 cursor-pointer"
              >
                <span className="text-emerald-100">{label}</span>
                <input
                  type="checkbox"
                  checked={notifPrefs[key]}
                  onChange={(e) =>
                    setNotifPrefs((prev) => ({
                      ...prev,
                      [key]: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-lime-400"
                />
              </label>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <h2 className="font-display text-base font-semibold text-white">
              Theme & Accessibility
            </h2>
            <label className="flex items-center justify-between rounded-xl border border-emerald-400/12 bg-emerald-950/50 px-3 py-2.5 text-xs cursor-pointer">
              <span className="text-emerald-100">
                Prefer Reduced Motion & Subtle Transitions
              </span>
              <input
                type="checkbox"
                checked={reducedMotion}
                onChange={(e) => setReducedMotion(e.target.checked)}
                className="h-4 w-4 accent-lime-400"
              />
            </label>
            <p className="text-[11px] text-emerald-200/65">
              Account email: <span className="text-white">{data.profile.email}</span>
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            {savedBanner ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-lime-300">
                <Check className="h-4 w-4" /> Settings saved
              </span>
            ) : (
              <span />
            )}

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-lime-400 to-emerald-400 px-5 py-2.5 text-xs font-semibold text-[#05160f] shadow-[0_0_20px_rgba(163,230,53,0.28)] cursor-pointer"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>Save Changes</span>
            </button>
          </div>
        </GlassCard>
      </form>
    </div>
  );
}
