"use client";

import React, { useMemo } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Loader2, Satellite } from "lucide-react";
import { useAgronova } from "@/components/providers/AgronovaProvider";
import { DataSourceBadge, GlassCard } from "@/components/ui/GlassCard";
import { formatAreaParts } from "@/lib/geo";
import type { FocusRequest } from "@/components/map/SatelliteFieldMap";

const SatelliteFieldMap = dynamic(
  () => import("@/components/map/SatelliteFieldMap").then((m) => m.SatelliteFieldMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[560px] items-center justify-center gap-2 rounded-2xl border border-emerald-400/15 bg-[#061c13] text-sm text-emerald-100">
        <Loader2 className="h-5 w-5 animate-spin text-lime-300" aria-hidden /> Loading satellite map…
      </div>
    ),
  }
);

export function FarmMonitoringMap({
  editable = false,
  focusRequest,
}: {
  editable?: boolean;
  focusRequest?: FocusRequest | null;
}) {
  const { data, refreshData } = useAgronova();
  const fields = useMemo(() => data?.fields || [], [data?.fields]);
  const isDemo = fields.some((f) => f.isDemo);
  const mapped = fields.filter((f) => f.boundary);
  const mappedHa = mapped.reduce((s, f) => s + Number(f.areaHectares), 0);

  return (
    <GlassCard className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Satellite className="h-5 w-5 text-lime-300" aria-hidden />
            <h2 className="text-lg font-semibold text-emerald-50">Farm Satellite Map</h2>
          </div>
          <p className="mt-1 text-sm text-emerald-200/70">
            {mapped.length} of {fields.length} fields mapped
            {mapped.length > 0 &&
              ` · ${formatAreaParts(mappedHa).hectares} ha (${formatAreaParts(mappedHa).acres} acres) measured`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DataSourceBadge isDemo={false} label="Live imagery tiles" />
          {!editable && (
            <Link
              href="/fields"
              className="rounded-lg border border-emerald-400/25 px-3 py-1.5 text-xs font-medium text-emerald-100 hover:bg-emerald-400/10"
            >
              Draw & edit fields
            </Link>
          )}
        </div>
      </div>
      <SatelliteFieldMap
        fields={fields}
        editable={editable}
        isDemo={isDemo}
        onFieldsChanged={refreshData}
        focusRequest={focusRequest}
        className="h-[480px] sm:h-[560px]"
      />
    </GlassCard>
  );
}
