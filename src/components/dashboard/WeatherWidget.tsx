"use client";

import React, { useState } from "react";
import {
  CloudRain,
  CloudSun,
  Droplets,
  MapPin,
  RefreshCw,
  Sun,
  Wind,
} from "lucide-react";
import { useAgronova } from "@/components/providers/AgronovaProvider";
import { DataSourceBadge, GlassCard } from "@/components/ui/GlassCard";
import { cn } from "@/lib/utils";

export function WeatherWidget({ compact = false }: { compact?: boolean }) {
  const { weather, weatherLoading, refreshWeather, data } = useAgronova();
  const [editingLoc, setEditingLoc] = useState(false);
  const [locInput, setLocInput] = useState(
    weather?.locationName || data?.farm.locationName || "Ludhiana, Punjab"
  );

  async function handleLocationSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!locInput.trim()) return;
    setEditingLoc(false);
    await refreshWeather(locInput.trim());
  }

  return (
    <GlassCard delay={0.18} className="flex flex-col justify-between">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-base font-semibold text-white">
              Weather Intelligence
            </h2>
            {weather && (
              <DataSourceBadge
                isDemo={weather.source === "sample_demo"}
                label={
                  weather.source === "sample_demo"
                    ? "Sample Weather"
                    : "Live OpenWeather"
                }
              />
            )}
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-emerald-200/80">
            <MapPin className="h-3.5 w-3.5 text-lime-300" />
            <span>{weather?.locationName || data?.farm.locationName}</span>
            <button
              onClick={() => setEditingLoc((v) => !v)}
              className="ml-1 text-[11px] text-lime-300 hover:underline cursor-pointer"
            >
              Change
            </button>
          </div>
        </div>

        <button
          onClick={() => refreshWeather(weather?.locationName)}
          aria-label="Refresh weather"
          className="rounded-lg border border-emerald-400/20 bg-emerald-950/60 p-1.5 text-emerald-200 hover:border-lime-400/40 transition cursor-pointer"
        >
          <RefreshCw
            className={cn("h-3.5 w-3.5", weatherLoading && "animate-spin")}
          />
        </button>
      </div>

      {editingLoc && (
        <form onSubmit={handleLocationSubmit} className="mt-3 flex gap-2">
          <input
            type="text"
            value={locInput}
            onChange={(e) => setLocInput(e.target.value)}
            placeholder="Enter city/district, e.g. Karnal, IN"
            className="flex-1 rounded-xl border border-emerald-400/25 bg-emerald-950/80 px-3 py-1.5 text-xs text-white focus:border-lime-400/50 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-xl bg-lime-400 px-3 py-1.5 text-xs font-semibold text-[#05160f] cursor-pointer"
          >
            Update
          </button>
        </form>
      )}

      {!weather ? (
        <div className="my-8 h-32 animate-pulse rounded-2xl bg-emerald-950/50" />
      ) : (
        <>
          {/* Current Weather Hero */}
          <div className="mt-4 flex items-center justify-between rounded-2xl border border-emerald-400/15 bg-emerald-950/55 p-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400/25 to-lime-400/20 border border-amber-300/30 text-amber-200">
                <CloudSun className="h-6 w-6" />
              </div>
              <div>
                <div className="font-display text-3xl font-bold text-white tabular-nums">
                  {weather.temperatureC}°C
                </div>
                <div className="text-xs font-medium text-emerald-100/85">
                  {weather.condition}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center text-[11px]">
              <div>
                <Droplets className="mx-auto h-3.5 w-3.5 text-sky-300" />
                <div className="mt-1 font-semibold text-white">
                  {weather.humidityPct}%
                </div>
                <div className="text-emerald-200/60">Humidity</div>
              </div>
              <div>
                <Wind className="mx-auto h-3.5 w-3.5 text-emerald-300" />
                <div className="mt-1 font-semibold text-white">
                  {weather.windKmh} km/h
                </div>
                <div className="text-emerald-200/60">Wind</div>
              </div>
              <div>
                <CloudRain className="mx-auto h-3.5 w-3.5 text-lime-300" />
                <div className="mt-1 font-semibold text-white">
                  {weather.rainProbPct}%
                </div>
                <div className="text-emerald-200/60">Rain</div>
              </div>
            </div>
          </div>

          {/* Farming-Specific Insights */}
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl border border-emerald-400/15 bg-emerald-950/50 p-2.5">
              <div className="flex items-center justify-between font-semibold">
                <span className="text-emerald-200/80">Irrigation Today</span>
                <span className="text-lime-300">
                  {weather.insights.irrigationSuitable.status}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-emerald-100/75 leading-snug">
                {weather.insights.irrigationSuitable.reason}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-400/15 bg-emerald-950/50 p-2.5">
              <div className="flex items-center justify-between font-semibold">
                <span className="text-emerald-200/80">Spraying Window</span>
                <span
                  className={cn(
                    weather.insights.sprayingSuitable.status === "Suitable"
                      ? "text-lime-300"
                      : "text-amber-300"
                  )}
                >
                  {weather.insights.sprayingSuitable.status}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-emerald-100/75 leading-snug">
                {weather.insights.sprayingSuitable.reason}
              </p>
            </div>
            {!compact && (
              <>
                <div className="rounded-xl border border-emerald-400/15 bg-emerald-950/50 p-2.5">
                  <div className="flex items-center justify-between font-semibold">
                    <span className="text-emerald-200/80">Rainfall Expected</span>
                    <span className="text-sky-300">
                      {weather.insights.rainfallExpected.status}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-emerald-100/75 leading-snug">
                    {weather.insights.rainfallExpected.reason}
                  </p>
                </div>
                <div className="rounded-xl border border-emerald-400/15 bg-emerald-950/50 p-2.5">
                  <div className="flex items-center justify-between font-semibold">
                    <span className="text-emerald-200/80">Crop Weather Risk</span>
                    <span
                      className={cn(
                        weather.insights.weatherRisk.level === "Low"
                          ? "text-lime-300"
                          : "text-amber-300"
                      )}
                    >
                      {weather.insights.weatherRisk.level}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-emerald-100/75 leading-snug">
                    {weather.insights.weatherRisk.reason}
                  </p>
                </div>
              </>
            )}
          </div>

          {/* 5-Day Forecast Strip */}
          <div className="mt-3 grid grid-cols-5 gap-1.5 text-center">
            {weather.forecast.slice(0, 5).map((day) => (
              <div
                key={day.date}
                className="rounded-xl border border-emerald-400/12 bg-emerald-950/55 px-1.5 py-2 text-[11px]"
              >
                <div className="font-semibold text-emerald-100">
                  {day.dayLabel}
                </div>
                <div className="my-1 flex justify-center text-amber-200">
                  {day.rainProbPct >= 45 ? (
                    <CloudRain className="h-4 w-4 text-sky-300" />
                  ) : (
                    <Sun className="h-4 w-4 text-amber-300" />
                  )}
                </div>
                <div className="font-mono font-semibold text-white">
                  {day.tempMaxC}°/{day.tempMinC}°
                </div>
                <div className="text-[10px] text-sky-300/85">
                  {day.rainProbPct}% rain
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </GlassCard>
  );
}
