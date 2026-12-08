"use client";

import React, { useState } from "react";
import { Info, Layers } from "lucide-react";
import { cn } from "@/lib/utils";
import { MAP_LAYERS, MAP_LAYER_BY_ID, type MapLayerId } from "@/lib/map-layers";

export function MapLayerSwitcher({
  active,
  onChange,
}: {
  active: MapLayerId;
  onChange: (id: MapLayerId) => void;
}) {
  const [showInfo, setShowInfo] = useState(false);
  const def = MAP_LAYER_BY_ID[active];

  return (
    <div className="flex flex-col gap-2">
      <div
        className="flex items-center gap-1 overflow-x-auto rounded-xl border border-emerald-400/20 bg-[#04130c]/85 p-1 backdrop-blur-md"
        role="radiogroup"
        aria-label="Map layer"
      >
        <Layers className="mx-1.5 h-4 w-4 shrink-0 text-emerald-200/60" aria-hidden />
        {MAP_LAYERS.map((layer) => (
          <button
            key={layer.id}
            type="button"
            role="radio"
            aria-checked={active === layer.id}
            title={layer.label}
            onClick={() => onChange(layer.id)}
            className={cn(
              "shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium transition",
              active === layer.id
                ? "bg-lime-400 text-[#062014]"
                : "text-emerald-100/80 hover:bg-emerald-400/10 hover:text-emerald-50"
            )}
          >
            {layer.shortLabel}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setShowInfo((v) => !v)}
          aria-expanded={showInfo}
          aria-label={`About the ${def.label} data source`}
          className="ml-auto shrink-0 rounded-lg p-1.5 text-emerald-200/70 hover:bg-emerald-400/10 hover:text-emerald-50"
        >
          <Info className="h-4 w-4" />
        </button>
      </div>

      {showInfo && (
        <div className="max-w-sm rounded-xl border border-emerald-400/20 bg-[#04130c]/92 p-3 text-xs leading-relaxed text-emerald-100/85 backdrop-blur-md">
          <p className="font-semibold text-emerald-50">{def.label}</p>
          <p className="mt-1">{def.description}</p>
          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-2 gap-y-1">
            <dt className="text-emerald-200/55">Source</dt>
            <dd>{def.provider}</dd>
            <dt className="text-emerald-200/55">Resolution</dt>
            <dd>{def.resolution}</dd>
          </dl>
          {def.caveat && <p className="mt-2 text-amber-200/90">{def.caveat}</p>}
        </div>
      )}
    </div>
  );
}

export function MapLegend({ active }: { active: MapLayerId }) {
  const legend = MAP_LAYER_BY_ID[active].legend;
  if (!legend) return null;
  return (
    <div className="rounded-xl border border-emerald-400/20 bg-[#04130c]/88 p-2.5 text-[11px] text-emerald-100/85 backdrop-blur-md">
      <p className="mb-1.5 font-semibold text-emerald-50">{legend.label}</p>
      <ul className="flex flex-col gap-1">
        {legend.stops.map((s) => (
          <li key={s.label} className="flex items-center gap-2">
            <span className="h-2.5 w-4 rounded-sm" style={{ backgroundColor: s.color }} aria-hidden />
            {s.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
