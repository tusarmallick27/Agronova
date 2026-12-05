"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Bell,
  Check,
  CheckCheck,
  CloudSun,
  Droplets,
  Sprout,
  Store,
} from "lucide-react";
import { useAgronova } from "@/components/providers/AgronovaProvider";
import { GlassCard } from "@/components/ui/GlassCard";
import type { NotificationItem } from "@/types/agronova";
import { cn, formatDateTimeShort } from "@/lib/utils";

const TYPE_ICONS: Record<NotificationItem["type"], React.ElementType> = {
  weather: CloudSun,
  task: Bell,
  crop_health: Sprout,
  irrigation: Droplets,
  market: Store,
};

export default function AlertsPage() {
  const { data, refreshData } = useAgronova();
  const [typeFilter, setTypeFilter] = useState<"all" | NotificationItem["type"]>(
    "all"
  );

  const items = useMemo(() => {
    const all = data?.notifications || [];
    if (typeFilter === "all") return all;
    return all.filter((n) => n.type === typeFilter);
  }, [data?.notifications, typeFilter]);

  async function markRead(id?: string) {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    await refreshData();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-lime-300" />
            <h1 className="font-display text-2xl font-bold text-white">
              Alerts & Notifications
            </h1>
          </div>
          <p className="mt-1 text-xs text-emerald-200/75">
            Weather advisories, irrigation triggers, crop health alerts, task reminders, and market updates.
          </p>
        </div>

        <button
          onClick={() => markRead()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-lime-400/35 bg-lime-400/15 px-3.5 py-2 text-xs font-semibold text-lime-200 hover:bg-lime-400/25 cursor-pointer"
        >
          <CheckCheck className="h-4 w-4" />
          <span>Mark All Read</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            "all",
            "weather",
            "irrigation",
            "crop_health",
            "task",
            "market",
          ] as const
        ).map((t) => (
          <button
            key={t}
            onClick={() => setTypeFilter(t)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium capitalize transition cursor-pointer",
              typeFilter === t
                ? "border-lime-400/50 bg-lime-400/20 text-lime-200"
                : "border-emerald-400/15 bg-emerald-950/60 text-emerald-200/75 hover:text-white"
            )}
          >
            {t.replace("_", " ")}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {items.length === 0 ? (
          <GlassCard className="py-10 text-center text-xs text-emerald-200/70">
            No alerts in this category.
          </GlassCard>
        ) : (
          items.map((n) => {
            const Icon = TYPE_ICONS[n.type] || AlertTriangle;
            return (
              <GlassCard
                key={n.id}
                className={cn(
                  "flex items-start justify-between gap-4 p-4",
                  !n.isRead && "border-lime-400/35"
                )}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border",
                      n.severity === "warning" || n.severity === "critical"
                        ? "border-amber-400/35 bg-amber-500/15 text-amber-300"
                        : "border-emerald-400/25 bg-emerald-500/15 text-lime-300"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-white">
                        {n.title}
                      </h3>
                      {!n.isRead && (
                        <span className="h-2 w-2 rounded-full bg-lime-400" />
                      )}
                    </div>
                    <p className="mt-1 text-xs text-emerald-100/80">
                      {n.message}
                    </p>
                    <span className="mt-1.5 block text-[11px] text-emerald-200/60">
                      {formatDateTimeShort(n.createdAt)} •{" "}
                      {n.type.replace("_", " ")}
                    </span>
                  </div>
                </div>
                {!n.isRead && (
                  <button
                    onClick={() => markRead(n.id)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-emerald-400/20 px-2.5 py-1 text-[11px] text-emerald-100 hover:border-lime-400/40 cursor-pointer"
                  >
                    <Check className="h-3 w-3" /> Read
                  </button>
                )}
              </GlassCard>
            );
          })
        )}
      </div>
    </div>
  );
}
