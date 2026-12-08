"use client";

import React, { useState } from "react";
import { Loader2, MapPin, Search, Sprout, X } from "lucide-react";
import type { FieldPlot } from "@/types/agronova";
import type { GeocodeResult } from "@/app/api/geocode/route";
import { formatLatLng, parseCoordinateQuery } from "@/lib/geo";

export type SearchSelection =
  | { kind: "field"; field: FieldPlot }
  | { kind: "place"; lat: number; lng: number; label: string; bbox?: [number, number, number, number] };

export function MapSearch({
  fields,
  onSelect,
}: {
  fields: FieldPlot[];
  onSelect: (selection: SearchSelection) => void;
}) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [places, setPlaces] = useState<GeocodeResult[] | null>(null);
  const [fieldMatches, setFieldMatches] = useState<FieldPlot[]>([]);

  const reset = () => {
    setPlaces(null);
    setFieldMatches([]);
    setError(null);
  };

  const choose = (selection: SearchSelection) => {
    onSelect(selection);
    reset();
  };

  const runSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (q.length < 2) return;
    reset();

    const coords = parseCoordinateQuery(q);
    if (coords) {
      choose({ kind: "place", ...coords, label: formatLatLng(coords.lat, coords.lng) });
      return;
    }

    const lower = q.toLowerCase();
    const matches = fields.filter(
      (f) => f.name.toLowerCase().includes(lower) || f.cropType.toLowerCase().includes(lower)
    );
    setFieldMatches(matches);

    setLoading(true);
    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Search failed");
      setPlaces(json.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed");
      setPlaces([]);
    } finally {
      setLoading(false);
    }
  };

  const showResults = places !== null || fieldMatches.length > 0 || error;

  return (
    <div className="relative w-full">
      <form onSubmit={runSearch} role="search" className="flex items-center gap-2">
        <label htmlFor="map-search" className="sr-only">
          Search village, district, coordinates, or field name
        </label>
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-200/60" aria-hidden />
          <input
            id="map-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.nativeEvent.isComposing || e.keyCode === 229)) e.preventDefault();
            }}
            placeholder="Village, district, '30.90, 75.85', or field name"
            className="h-10 w-full rounded-xl border border-emerald-400/20 bg-[#04130c]/85 pl-9 pr-9 text-sm text-emerald-50 placeholder:text-emerald-200/45 backdrop-blur-md focus:border-lime-400/60 focus:outline-none focus:ring-2 focus:ring-lime-400/25"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                reset();
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-emerald-200/60 hover:text-emerald-50"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <button
          type="submit"
          disabled={loading || query.trim().length < 2}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-lime-400 px-3.5 text-sm font-semibold text-[#062014] transition hover:bg-lime-300 disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Search className="h-4 w-4" aria-hidden />}
          <span className="hidden sm:inline">Search</span>
        </button>
      </form>

      {showResults && (
        <div
          className="absolute left-0 right-0 top-12 z-20 max-h-72 overflow-y-auto rounded-xl border border-emerald-400/20 bg-[#04130c]/95 p-1.5 shadow-2xl backdrop-blur-md"
          role="listbox"
          aria-label="Search results"
        >
          {fieldMatches.length > 0 && (
            <p className="px-2.5 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-200/55">Your fields</p>
          )}
          {fieldMatches.map((f) => (
            <button
              key={f.id}
              type="button"
              role="option"
              aria-selected={false}
              disabled={!f.boundary}
              onClick={() => choose({ kind: "field", field: f })}
              className="flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-emerald-50 hover:bg-emerald-400/10 disabled:cursor-not-allowed disabled:opacity-55"
            >
              <Sprout className="mt-0.5 h-4 w-4 shrink-0 text-lime-300" aria-hidden />
              <span>
                {f.name}
                <span className="block text-xs text-emerald-200/60">
                  {f.boundary ? `${f.cropType} · mapped` : "Not mapped yet. Draw its boundary first."}
                </span>
              </span>
            </button>
          ))}

          {places && places.length > 0 && (
            <p className="px-2.5 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-emerald-200/55">Places</p>
          )}
          {places?.map((p) => (
            <button
              key={p.id}
              type="button"
              role="option"
              aria-selected={false}
              onClick={() => choose({ kind: "place", lat: p.lat, lng: p.lng, label: p.label, bbox: p.bbox })}
              className="flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-emerald-50 hover:bg-emerald-400/10"
            >
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" aria-hidden />
              <span className="text-pretty">
                {p.label}
                <span className="block text-xs capitalize text-emerald-200/60">{p.type}</span>
              </span>
            </button>
          ))}

          {places && places.length === 0 && !error && fieldMatches.length === 0 && (
            <p className="px-2.5 py-3 text-sm text-emerald-200/70">
              No places found. Try a district name or coordinates like 30.90, 75.85.
            </p>
          )}
          {error && <p className="px-2.5 py-3 text-sm text-amber-200">{error}</p>}
          {places && places.length > 0 && (
            <p className="px-2.5 pb-1 pt-2 text-[10px] text-emerald-200/45">Search © OpenStreetMap contributors (Nominatim)</p>
          )}
        </div>
      )}
    </div>
  );
}
