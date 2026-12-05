"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type {
  AppDashboardPayload,
  WeatherIntelligence,
} from "@/types/agronova";

export type DateRangePreset = "today" | "7d" | "30d" | "season";

interface AgronovaContextValue {
  data: AppDashboardPayload | null;
  weather: WeatherIntelligence | null;
  loading: boolean;
  weatherLoading: boolean;
  error: string | null;
  dateRange: DateRangePreset;
  setDateRange: (range: DateRangePreset) => void;
  assistantOpen: boolean;
  setAssistantOpen: (open: boolean) => void;
  refreshData: () => Promise<void>;
  refreshWeather: (locationOverride?: string) => Promise<void>;
}

const AgronovaContext = createContext<AgronovaContextValue | null>(null);

export function AgronovaProvider({
  children,
  initialData,
}: {
  children: React.ReactNode;
  initialData?: AppDashboardPayload | null;
}) {
  const [data, setData] = useState<AppDashboardPayload | null>(initialData || null);
  const [weather, setWeather] = useState<WeatherIntelligence | null>(null);
  const [loading, setLoading] = useState(!initialData);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<DateRangePreset>("7d");
  const [assistantOpen, setAssistantOpen] = useState(false);

  const refreshData = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch("/api/dashboard", { cache: "no-store" });
      if (!res.ok) {
        if (res.status === 401) {
          window.location.href = "/login";
          return;
        }
        throw new Error("Failed to load farm intelligence data.");
      }
      const json = (await res.json()) as AppDashboardPayload;
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load farm data.");
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshWeather = useCallback(async (locationOverride?: string) => {
    try {
      setWeatherLoading(true);
      const q = locationOverride
        ? `?location=${encodeURIComponent(locationOverride)}`
        : "";
      const res = await fetch(`/api/weather${q}`, { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as WeatherIntelligence;
        setWeather(json);
      }
    } catch {
      // Weather widget handles null state gracefully
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!initialData) {
      refreshData();
    }
    refreshWeather(initialData?.farm.locationName);
  }, [initialData, refreshData, refreshWeather]);

  return (
    <AgronovaContext.Provider
      value={{
        data,
        weather,
        loading,
        weatherLoading,
        error,
        dateRange,
        setDateRange,
        assistantOpen,
        setAssistantOpen,
        refreshData,
        refreshWeather,
      }}
    >
      {children}
    </AgronovaContext.Provider>
  );
}

export function useAgronova() {
  const ctx = useContext(AgronovaContext);
  if (!ctx) {
    throw new Error("useAgronova must be used inside AgronovaProvider");
  }
  return ctx;
}
