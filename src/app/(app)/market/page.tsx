"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Filter, RefreshCw, Store, TrendingUp } from "lucide-react";
import { DataSourceBadge, GlassCard } from "@/components/ui/GlassCard";
import type { MandiPriceRecord } from "@/types/agronova";
import { formatCurrencyINR } from "@/lib/utils";

const CROPS = [
  "All",
  "Rice",
  "Wheat",
  "Potato",
  "Onion",
  "Tomato",
  "Maize",
  "Mustard",
  "Soybean",
];

const STATES = [
  "All",
  "Punjab",
  "Uttar Pradesh",
  "Maharashtra",
  "Madhya Pradesh",
  "Rajasthan",
  "Karnataka",
  "West Bengal",
];

export default function MarketPricesPage() {
  const [commodity, setCommodity] = useState("All");
  const [stateFilter, setStateFilter] = useState("All");
  const [districtFilter, setDistrictFilter] = useState("");
  const [marketFilter, setMarketFilter] = useState("");
  const [records, setRecords] = useState<MandiPriceRecord[]>([]);
  const [isLive, setIsLive] = useState(false);
  const [sourceLabel, setSourceLabel] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState<MandiPriceRecord | null>(
    null
  );

  const loadPrices = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (commodity !== "All") params.set("commodity", commodity);
      if (stateFilter !== "All") params.set("state", stateFilter);
      if (districtFilter.trim()) params.set("district", districtFilter.trim());
      if (marketFilter.trim()) params.set("market", marketFilter.trim());

      const res = await fetch(`/api/market?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const json = await res.json();
        setRecords(json.records || []);
        setIsLive(Boolean(json.isLive));
        setSourceLabel(json.sourceLabel || "");
        setSelectedRecord((prev) =>
          json.records?.find((r: MandiPriceRecord) => r.id === prev?.id) ||
          json.records?.[0] ||
          null
        );
      }
    } finally {
      setLoading(false);
    }
  }, [commodity, stateFilter, districtFilter, marketFilter]);

  useEffect(() => {
    loadPrices();
  }, [loadPrices]);

  const comparisonChartData = useMemo(
    () =>
      records.slice(0, 8).map((r) => ({
        name: `${r.commodity} (${r.district})`,
        min: r.minPrice,
        modal: r.modalPrice,
        max: r.maxPrice,
      })),
    [records]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Store className="h-5 w-5 text-amber-300" />
            <h1 className="font-display text-2xl font-bold text-white">
              Indian Mandi Market Intelligence
            </h1>
            <DataSourceBadge
              isDemo={!isLive}
              label={isLive ? "Live Agmarknet Feed" : "Sample Mandi Data"}
            />
          </div>
          <p className="mt-1 text-xs text-emerald-200/75">
            {sourceLabel ||
              "Crop-wise & market-wise mandi price comparison across Indian states."}
          </p>
        </div>

        <button
          onClick={loadPrices}
          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/25 bg-emerald-950/65 px-3.5 py-2 text-xs font-medium text-emerald-100 hover:border-lime-400/45 cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh Prices</span>
        </button>
      </div>

      {/* Filters */}
      <GlassCard className="p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-lime-300 mb-3">
          <Filter className="h-3.5 w-3.5" />
          <span>Filter Mandi Markets</span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          <div>
            <label className="mb-1 block text-emerald-200/75">Crop</label>
            <select
              value={commodity}
              onChange={(e) => setCommodity(e.target.value)}
              className="w-full rounded-xl border border-emerald-400/20 bg-[#061b12] px-3 py-2 text-white"
            >
              {CROPS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-emerald-200/75">State</label>
            <select
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="w-full rounded-xl border border-emerald-400/20 bg-[#061b12] px-3 py-2 text-white"
            >
              {STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-emerald-200/75">District</label>
            <input
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              placeholder="e.g., Ludhiana, Agra"
              className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3 py-2 text-white placeholder:text-emerald-200/40"
            />
          </div>
          <div>
            <label className="mb-1 block text-emerald-200/75">
              Market / APMC Name
            </label>
            <input
              value={marketFilter}
              onChange={(e) => setMarketFilter(e.target.value)}
              placeholder="Search market..."
              className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3 py-2 text-white placeholder:text-emerald-200/40"
            />
          </div>
        </div>
      </GlassCard>

      {/* Price Charts Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <GlassCard>
          <h2 className="font-display text-base font-semibold text-white">
            Crop & Market Modal Price Comparison (₹ / Quintal)
          </h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonChartData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(110, 231, 183, 0.1)"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#9fc0b0", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#9fc0b0", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(6, 25, 17, 0.94)",
                    border: "1px solid rgba(163, 230, 53, 0.35)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="min" name="Min ₹" fill="#34d399" radius={[4, 4, 0, 0]} />
                <Bar dataKey="modal" name="Modal ₹" fill="#a3e635" radius={[4, 4, 0, 0]} />
                <Bar dataKey="max" name="Max ₹" fill="#d4a94e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                {selectedRecord
                  ? `${selectedRecord.commodity} — ${selectedRecord.marketName}`
                  : "Price Trend"}
              </h2>
              <p className="text-xs text-emerald-200/70">
                {selectedRecord
                  ? `${selectedRecord.district}, ${selectedRecord.state} • ${selectedRecord.variety}`
                  : "Select any market row below to inspect trend"}
              </p>
            </div>
            {selectedRecord && (
              <div className="text-right">
                <div className="font-display text-xl font-bold text-lime-300">
                  {formatCurrencyINR(selectedRecord.modalPrice)}
                </div>
                <div className="text-[10px] text-emerald-200/70">
                  {selectedRecord.unit}
                </div>
              </div>
            )}
          </div>
          <div className="mt-4 h-60">
            {selectedRecord ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={selectedRecord.history}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(110, 231, 183, 0.1)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: "#9fc0b0", fontSize: 11 }}
                    axisLine={false}
                  />
                  <YAxis
                    domain={["auto", "auto"]}
                    tick={{ fill: "#9fc0b0", fontSize: 11 }}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(6, 25, 17, 0.94)",
                      border: "1px solid rgba(163, 230, 53, 0.35)",
                      borderRadius: "12px",
                      fontSize: "12px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="modalPrice"
                    name="Modal Price (₹/q)"
                    stroke="#a3e635"
                    strokeWidth={3}
                    dot={{ r: 4, fill: "#a3e635" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-emerald-200/60">
                Select a mandi record to view historical prices.
              </div>
            )}
          </div>
        </GlassCard>
      </div>

      {/* Mandi Table */}
      <GlassCard>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-white">
            Mandi Price Table ({records.length} markets)
          </h2>
          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-200/70">
            <TrendingUp className="h-3.5 w-3.5 text-lime-300" /> Click any row for price trend
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead>
              <tr className="border-b border-emerald-400/15 text-emerald-200/75">
                <th className="py-2.5 pr-4">Commodity</th>
                <th className="py-2.5 pr-4">Variety</th>
                <th className="py-2.5 pr-4">Market / APMC</th>
                <th className="py-2.5 pr-4">District, State</th>
                <th className="py-2.5 pr-4 text-right">Min</th>
                <th className="py-2.5 pr-4 text-right">Max</th>
                <th className="py-2.5 pr-4 text-right">Modal</th>
                <th className="py-2.5 text-right">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-400/10">
              {records.map((r) => (
                <tr
                  key={r.id}
                  onClick={() => setSelectedRecord(r)}
                  className={`cursor-pointer transition hover:bg-emerald-500/10 ${
                    selectedRecord?.id === r.id ? "bg-lime-400/10" : ""
                  }`}
                >
                  <td className="py-3 pr-4 font-semibold text-white">
                    {r.commodity}
                  </td>
                  <td className="py-3 pr-4 text-emerald-200/80">{r.variety}</td>
                  <td className="py-3 pr-4 text-emerald-100">{r.marketName}</td>
                  <td className="py-3 pr-4 text-emerald-200/75">
                    {r.district}, {r.state}
                  </td>
                  <td className="py-3 pr-4 text-right font-mono text-emerald-200">
                    {formatCurrencyINR(r.minPrice)}
                  </td>
                  <td className="py-3 pr-4 text-right font-mono text-amber-200">
                    {formatCurrencyINR(r.maxPrice)}
                  </td>
                  <td className="py-3 pr-4 text-right font-mono font-bold text-lime-300">
                    {formatCurrencyINR(r.modalPrice)}
                  </td>
                  <td className="py-3 text-right text-emerald-200/65">
                    {r.arrivalDate}
                  </td>
                </tr>
              ))}
              {records.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="py-8 text-center text-emerald-200/65"
                  >
                    No mandi prices match your current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
