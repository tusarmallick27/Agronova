"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  delay?: number;
  onClick?: () => void;
}

export function GlassCard({
  children,
  className,
  hover = false,
  delay = 0,
  onClick,
}: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay, ease: [0.22, 1, 0.36, 1] }}
      onClick={onClick}
      className={cn(
        "agro-glass rounded-2xl p-5",
        hover && "agro-glass-hover cursor-pointer",
        className
      )}
    >
      {children}
    </motion.div>
  );
}

export function DataSourceBadge({
  isDemo,
  label,
}: {
  isDemo: boolean;
  label?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-wide border",
        isDemo
          ? "bg-amber-500/15 text-amber-200 border-amber-400/30"
          : "bg-emerald-400/15 text-emerald-200 border-emerald-400/30"
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          isDemo ? "bg-amber-400" : "bg-lime-400 animate-pulse"
        )}
      />
      {label || (isDemo ? "Sample / Demo Data" : "Connected Data")}
    </span>
  );
}
