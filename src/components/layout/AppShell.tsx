"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Bot,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CloudSun,
  Droplets,
  FlaskConical,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Map as MapIcon,
  Menu,
  Plus,
  Search,
  Settings,
  Sprout,
  Stethoscope,
  Store,
  Tractor,
  X,
} from "lucide-react";
import {
  type DateRangePreset,
  useAgronova,
} from "@/components/providers/AgronovaProvider";
import { AgronovaLogo } from "@/components/ui/AgronovaLogo";
import { AIAssistantPanel } from "@/components/ai/AIAssistantPanel";
import { cn, formatDateTimeShort } from "@/lib/utils";

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/crops", label: "Crop Management", icon: Sprout },
  { href: "/fields", label: "Field Monitoring", icon: MapIcon },
  { href: "/soil", label: "Soil Health", icon: FlaskConical },
  { href: "/weather", label: "Weather Intelligence", icon: CloudSun },
  { href: "/irrigation", label: "Smart Irrigation", icon: Droplets },
  { href: "/equipment", label: "Equipment Management", icon: Tractor },
  { href: "/market", label: "Market Prices", icon: Store },
  { href: "/crop-doctor", label: "AI Crop Doctor", icon: Stethoscope },
  { href: "/reports", label: "Reports & Analytics", icon: BarChart3 },
  { href: "/alerts", label: "Alerts & Notifications", icon: Bell },
  { href: "/settings", label: "Settings", icon: Settings },
];

const DATE_RANGE_LABELS: Record<DateRangePreset, string> = {
  today: "Today",
  "7d": "Last 7 Days",
  "30d": "Last 30 Days",
  season: "Current Season",
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data, dateRange, setDateRange, setAssistantOpen, refreshData } =
    useAgronova();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const unreadCount = useMemo(
    () => (data?.notifications || []).filter((n) => !n.isRead).length,
    [data?.notifications]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{
      id: string;
      title: string;
      subtitle: string;
      href: string;
    }> = [];

    for (const nav of NAV_ITEMS) {
      if (nav.label.toLowerCase().includes(q)) {
        results.push({
          id: `nav_${nav.href}`,
          title: nav.label,
          subtitle: "Page",
          href: nav.href,
        });
      }
    }
    for (const f of data?.fields || []) {
      if (
        f.name.toLowerCase().includes(q) ||
        f.cropType.toLowerCase().includes(q)
      ) {
        results.push({
          id: f.id,
          title: f.name,
          subtitle: `Field • ${f.cropType} (${f.areaHectares} ha)`,
          href: `/fields?selected=${encodeURIComponent(f.id)}`,
        });
      }
    }
    for (const c of data?.crops || []) {
      if (
        c.name.toLowerCase().includes(q) ||
        (c.variety || "").toLowerCase().includes(q)
      ) {
        results.push({
          id: c.id,
          title: `${c.name}${c.variety ? ` (${c.variety})` : ""}`,
          subtitle: `Crop • ${c.stage}`,
          href: "/crops",
        });
      }
    }
    for (const t of data?.tasks || []) {
      if (t.title.toLowerCase().includes(q)) {
        results.push({
          id: t.id,
          title: t.title,
          subtitle: `Task • ${t.status}`,
          href: "/dashboard#tasks",
        });
      }
    }
    return results.slice(0, 8);
  }, [searchQuery, data]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function handleMarkAllRead() {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    await refreshData();
  }

  const initials = (data?.profile.fullName || "AG")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="relative min-h-screen w-full text-[#f1f8f4]">
      {/* Immersive Aerial Farmland Environment */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div
          className="absolute inset-0 scale-[1.03] bg-cover bg-center bg-no-repeat transition-transform duration-1000"
          style={{
            backgroundImage: "url('/images/aerial-farmland-bg.jpg')",
          }}
        />
        {/* Deep forest-green atmospheric overlay keeping aerial landscape visible */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 65% 25%, rgba(12, 48, 32, 0.42) 0%, rgba(5, 22, 15, 0.78) 65%, rgba(4, 17, 11, 0.90) 100%)",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#04150e]/60 via-transparent to-[#04150e]/85" />
      </div>

      <div className="relative z-10 flex min-h-screen">
        {/* Desktop Fixed Sidebar */}
        <aside
          className={cn(
            "hidden lg:flex fixed inset-y-0 left-0 z-30 flex-col border-r border-emerald-400/15 bg-[#061b12]/80 backdrop-blur-2xl transition-all duration-300",
            collapsed ? "w-[84px]" : "w-[264px]"
          )}
        >
          {/* Logo + Collapse */}
          <div className="flex h-16 items-center justify-between border-b border-emerald-400/12 px-4">
            <Link href="/dashboard" className="min-w-0">
              <AgronovaLogo collapsed={collapsed} />
            </Link>
            <button
              onClick={() => setCollapsed((v) => !v)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-emerald-400/20 bg-emerald-950/70 text-emerald-200/80 hover:border-lime-400/40 hover:text-white transition cursor-pointer"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Nav Links */}
          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
            {NAV_ITEMS.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href));
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-all",
                    active
                      ? "bg-gradient-to-r from-lime-400/22 via-emerald-500/22 to-emerald-700/10 text-lime-200 border border-lime-400/35 shadow-[0_0_20px_rgba(163,230,53,0.14)]"
                      : "text-emerald-100/72 hover:bg-emerald-500/12 hover:text-white border border-transparent"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4.5 w-4.5 shrink-0 transition-colors",
                      active
                        ? "text-lime-300"
                        : "text-emerald-300/70 group-hover:text-lime-200"
                    )}
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                  {item.href === "/alerts" && unreadCount > 0 && (
                    <span
                      className={cn(
                        "ml-auto rounded-full bg-lime-400/25 border border-lime-400/40 px-1.5 py-0.5 text-[10px] font-bold text-lime-200",
                        collapsed && "absolute right-1.5 top-1.5 px-1 py-0 text-[9px]"
                      )}
                    >
                      {unreadCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Bottom Sidebar Panels: AI Assistant, User Profile, Help */}
          <div className="space-y-2 border-t border-emerald-400/12 p-3">
            <button
              onClick={() => setAssistantOpen(true)}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl border border-lime-400/30 bg-gradient-to-r from-emerald-700/40 to-lime-600/20 px-3 py-2.5 text-left text-xs font-semibold text-lime-200 hover:border-lime-300/55 transition cursor-pointer",
                collapsed && "justify-center px-2"
              )}
            >
              <Bot className="h-4.5 w-4.5 shrink-0 text-lime-300" />
              {!collapsed && (
                <div className="min-w-0">
                  <div className="truncate">AI Assistant</div>
                  <div className="truncate text-[10px] font-normal text-emerald-200/75">
                    EN • हिन्दी • বাংলা
                  </div>
                </div>
              )}
            </button>

            <button
              onClick={() => setHelpOpen(true)}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs text-emerald-200/75 hover:bg-emerald-500/10 hover:text-white transition cursor-pointer",
                collapsed && "justify-center px-2"
              )}
            >
              <HelpCircle className="h-4 w-4 shrink-0 text-emerald-300/75" />
              {!collapsed && <span>Help & Support</span>}
            </button>

            <Link
              href="/settings"
              className={cn(
                "flex items-center gap-2.5 rounded-xl border border-emerald-400/15 bg-emerald-950/60 p-2 hover:border-lime-400/30 transition",
                collapsed && "justify-center"
              )}
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-lime-400/30 to-emerald-600/40 text-xs font-bold text-lime-100 border border-lime-400/30">
                {initials}
              </div>
              {!collapsed && (
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-white">
                    {data?.profile.fullName || "Loading..."}
                  </p>
                  <p className="truncate text-[10px] text-emerald-200/70">
                    {data?.farm.name || "AGRONOVA Farm"}
                  </p>
                </div>
              )}
            </Link>
          </div>
        </aside>

        {/* Mobile Drawer Sidebar */}
        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
              />
              <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ duration: 0.24 }}
                className="fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-emerald-400/20 bg-[#061b12]/95 backdrop-blur-2xl lg:hidden"
              >
                <div className="flex h-16 items-center justify-between border-b border-emerald-400/15 px-4">
                  <AgronovaLogo />
                  <button
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close menu"
                    className="rounded-lg p-1.5 text-emerald-200 hover:bg-emerald-500/15"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
                  {NAV_ITEMS.map((item) => {
                    const active = pathname === item.href;
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                          active
                            ? "bg-lime-400/20 text-lime-200 border border-lime-400/35"
                            : "text-emerald-100/80 hover:bg-emerald-500/12"
                        )}
                      >
                        <Icon className="h-4.5 w-4.5 text-lime-300/85" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>
                <div className="border-t border-emerald-400/15 p-3 space-y-2">
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      setAssistantOpen(true);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl border border-lime-400/35 bg-lime-400/15 px-3 py-2.5 text-xs font-semibold text-lime-200"
                  >
                    <Bot className="h-4 w-4" />
                    <span>Open AI Farming Assistant</span>
                  </button>
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      setHelpOpen(true);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-emerald-200/80 hover:bg-emerald-500/10"
                  >
                    <HelpCircle className="h-4 w-4" />
                    <span>Help & Support</span>
                  </button>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Main Content Area */}
        <div
          className={cn(
            "flex min-w-0 flex-1 flex-col transition-all duration-300",
            collapsed ? "lg:pl-[84px]" : "lg:pl-[264px]"
          )}
        >
          {/* Top Header */}
          <header className="sticky top-0 z-20 border-b border-emerald-400/12 bg-[#061b12]/72 backdrop-blur-xl">
            <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6">
              {/* Mobile menu button + brand */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setMobileOpen(true)}
                  aria-label="Open navigation menu"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-950/60 text-emerald-100 lg:hidden"
                >
                  <Menu className="h-5 w-5" />
                </button>
                <div className="lg:hidden">
                  <AgronovaLogo size="sm" />
                </div>
                <div className="hidden xl:block">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-lime-300/85">
                    AGRONOVA
                  </span>
                  <p className="text-[11px] text-emerald-200/65">
                    The Intelligence Behind Every Harvest
                  </p>
                </div>
              </div>

              {/* Global Search */}
              <div className="relative hidden md:block w-full max-w-md">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-300/65" />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search fields, crops, tasks, reports..."
                  className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/65 py-2 pl-10 pr-4 text-xs text-white placeholder:text-emerald-200/45 focus:border-lime-400/50 focus:outline-none"
                />
                {searchFocused && searchResults.length > 0 && (
                  <div className="absolute left-0 right-0 top-11 z-40 rounded-xl agro-popover p-2 space-y-1">
                    {searchResults.map((res) => (
                      <Link
                        key={res.id}
                        href={res.href}
                        onClick={() => setSearchQuery("")}
                        className="flex items-center justify-between rounded-lg px-3 py-2 text-xs hover:bg-emerald-500/15 transition"
                      >
                        <span className="font-medium text-white">{res.title}</span>
                        <span className="text-[11px] text-emerald-200/65">
                          {res.subtitle}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Header Actions */}
              <div className="flex items-center gap-2 sm:gap-2.5">
                {/* Date range selector */}
                <div className="hidden sm:flex items-center gap-1.5 rounded-xl border border-emerald-400/20 bg-emerald-950/65 px-2.5 py-1.5 text-xs text-emerald-100">
                  <Calendar className="h-3.5 w-3.5 text-lime-300" />
                  <select
                    aria-label="Select date range"
                    value={dateRange}
                    onChange={(e) =>
                      setDateRange(e.target.value as DateRangePreset)
                    }
                    className="bg-transparent text-xs font-medium text-emerald-50 focus:outline-none cursor-pointer"
                  >
                    {(Object.keys(DATE_RANGE_LABELS) as DateRangePreset[]).map(
                      (k) => (
                        <option
                          key={k}
                          value={k}
                          className="bg-[#061b12] text-white"
                        >
                          {DATE_RANGE_LABELS[k]}
                        </option>
                      )
                    )}
                  </select>
                </div>

                {/* Quick Action button */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setQuickOpen((v) => !v);
                      setNotifOpen(false);
                      setProfileOpen(false);
                    }}
                    className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-lime-400 to-emerald-400 px-3 py-1.5 text-xs font-semibold text-[#05160f] shadow-[0_0_20px_rgba(163,230,53,0.28)] hover:brightness-105 transition cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Quick Action</span>
                  </button>
                  {quickOpen && (
                    <div className="absolute right-0 top-11 z-40 w-56 rounded-xl agro-popover p-1.5 space-y-1">
                      <Link
                        href="/crop-doctor"
                        onClick={() => setQuickOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-emerald-50 hover:bg-emerald-500/15"
                      >
                        <Stethoscope className="h-4 w-4 text-lime-300" />
                        <span>Scan Crop Leaf (AI Doctor)</span>
                      </Link>
                      <Link
                        href="/soil"
                        onClick={() => setQuickOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-emerald-50 hover:bg-emerald-500/15"
                      >
                        <FlaskConical className="h-4 w-4 text-emerald-300" />
                        <span>Log Soil Test Reading</span>
                      </Link>
                      <Link
                        href="/fields"
                        onClick={() => setQuickOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-emerald-50 hover:bg-emerald-500/15"
                      >
                        <MapIcon className="h-4 w-4 text-emerald-300" />
                        <span>Register New Field</span>
                      </Link>
                      <Link
                        href="/crops"
                        onClick={() => setQuickOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-emerald-50 hover:bg-emerald-500/15"
                      >
                        <Sprout className="h-4 w-4 text-lime-300" />
                        <span>Add Crop Batch</span>
                      </Link>
                    </div>
                  )}
                </div>

                {/* Notifications Bell */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setNotifOpen((v) => !v);
                      setQuickOpen(false);
                      setProfileOpen(false);
                    }}
                    aria-label="Notifications"
                    className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-950/65 text-emerald-100 hover:border-lime-400/40 transition cursor-pointer"
                  >
                    <Bell className="h-4 w-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-lime-400 px-1 text-[10px] font-bold text-[#05160f]">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                  {notifOpen && (
                    <div className="absolute right-0 top-11 z-40 w-80 rounded-2xl agro-popover p-3">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-semibold text-white">
                          Farm Alerts ({unreadCount} unread)
                        </span>
                        {unreadCount > 0 && (
                          <button
                            onClick={handleMarkAllRead}
                            className="text-[11px] text-lime-300 hover:underline cursor-pointer"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                      <div className="max-h-64 space-y-2 overflow-y-auto">
                        {(data?.notifications || []).slice(0, 4).map((n) => (
                          <div
                            key={n.id}
                            className={cn(
                              "rounded-xl border p-2.5 text-xs",
                              n.isRead
                                ? "border-emerald-400/10 bg-emerald-950/40 text-emerald-200/70"
                                : "border-lime-400/25 bg-emerald-900/40 text-white"
                            )}
                          >
                            <div className="font-medium">{n.title}</div>
                            <p className="mt-0.5 text-[11px] text-emerald-200/75">
                              {n.message}
                            </p>
                            <span className="mt-1 block text-[10px] text-emerald-300/55">
                              {formatDateTimeShort(n.createdAt)}
                            </span>
                          </div>
                        ))}
                      </div>
                      <Link
                        href="/alerts"
                        onClick={() => setNotifOpen(false)}
                        className="mt-2.5 block rounded-lg bg-emerald-500/15 py-1.5 text-center text-xs font-medium text-lime-200 hover:bg-emerald-500/25"
                      >
                        View All Alerts
                      </Link>
                    </div>
                  )}
                </div>

                {/* Profile Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setProfileOpen((v) => !v);
                      setNotifOpen(false);
                      setQuickOpen(false);
                    }}
                    className="flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-950/65 py-1 pl-1.5 pr-2.5 hover:border-lime-400/40 transition cursor-pointer"
                  >
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-lime-400/35 to-emerald-600/40 text-[11px] font-bold text-lime-100 border border-lime-400/30">
                      {initials}
                    </div>
                    <div className="hidden lg:block text-left">
                      <p className="text-xs font-semibold leading-tight text-white">
                        {data?.profile.fullName || "Farmer"}
                      </p>
                      <p className="text-[10px] leading-tight text-emerald-200/70">
                        {data?.profile.role || "Farm Owner"}
                      </p>
                    </div>
                    <ChevronDown className="h-3.5 w-3.5 text-emerald-200/70" />
                  </button>
                  {profileOpen && (
                    <div className="absolute right-0 top-11 z-40 w-56 rounded-xl agro-popover p-1.5 space-y-1">
                      <div className="border-b border-emerald-400/15 px-3 py-2">
                        <p className="text-xs font-semibold text-white">
                          {data?.profile.fullName}
                        </p>
                        <p className="truncate text-[11px] text-emerald-200/65">
                          {data?.profile.email}
                        </p>
                      </div>
                      <Link
                        href="/settings"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-emerald-100 hover:bg-emerald-500/15"
                      >
                        <Settings className="h-3.5 w-3.5 text-lime-300" />
                        <span>Farm & Account Settings</span>
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-red-200 hover:bg-red-500/15 cursor-pointer"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </header>

          {/* Page Content */}
          <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6">
            {children}
          </main>
        </div>
      </div>

      {/* Help & Transparency Modal */}
      <AnimatePresence>
        {helpOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="w-full max-w-lg rounded-2xl agro-popover p-6"
            >
              <div className="flex items-center justify-between border-b border-emerald-400/15 pb-3">
                <div className="flex items-center gap-2">
                  <HelpCircle className="h-5 w-5 text-lime-300" />
                  <h3 className="font-display text-base font-semibold text-white">
                    AGRONOVA Help & Data Transparency
                  </h3>
                </div>
                <button
                  onClick={() => setHelpOpen(false)}
                  className="rounded-lg p-1 text-emerald-200 hover:bg-emerald-500/15"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 space-y-3 text-xs leading-relaxed text-emerald-100/85">
                <div className="rounded-xl border border-amber-400/25 bg-amber-500/10 p-3 flex gap-2.5">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300 mt-0.5" />
                  <div>
                    <p className="font-semibold text-amber-200">
                      Sample vs. Live Connected Data
                    </p>
                    <p className="mt-1 text-amber-100/80">
                      AGRONOVA clearly labels all demonstration/sample figures
                      (weather, mandi prices, field visualization overlays, and
                      offline AI previews) whenever external API keys are not
                      yet configured in <code>.env.local</code>.
                    </p>
                  </div>
                </div>
                <p>
                  <strong>Kisan Call Center (India):</strong> Dial{" "}
                  <span className="text-lime-300 font-semibold">1800-180-1551</span>{" "}
                  (toll-free) for verified regional Krishi Vigyan Kendra (KVK)
                  agronomic advisories.
                </p>
                <p>
                  <strong>AI Crop Doctor Disclaimer:</strong> Photo diagnoses are
                  preliminary screenings only. Always confirm before spraying.
                </p>
              </div>
              <div className="mt-5 flex justify-end">
                <button
                  onClick={() => setHelpOpen(false)}
                  className="rounded-xl bg-lime-400 px-4 py-2 text-xs font-semibold text-[#05160f] cursor-pointer"
                >
                  Got it
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Multilingual AI Assistant */}
      <AIAssistantPanel />
    </div>
  );
}
