"use client";

import React from "react";
import { Sprout } from "lucide-react";
import { cn } from "@/lib/utils";

export function AgronovaLogo({
  collapsed = false,
  size = "md",
  showTagline = false,
}: {
  collapsed?: boolean;
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div
        className={cn(
          "relative flex shrink-0 items-center justify-center rounded-xl border border-lime-400/40 bg-gradient-to-br from-emerald-500/35 via-emerald-800/60 to-lime-500/20 shadow-[0_0_24px_rgba(163,230,53,0.28)]",
          size === "sm" && "h-9 w-9",
          size === "md" && "h-10 w-10",
          size === "lg" && "h-12 w-12"
        )}
      >
        <Sprout
          className={cn(
            "text-lime-300",
            size === "sm" && "h-5 w-5",
            size === "md" && "h-5 w-5",
            size === "lg" && "h-6 w-6"
          )}
        />
        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#061a12] bg-lime-400" />
      </div>
      {!collapsed && (
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "font-display font-bold tracking-[0.14em] text-[#f1f8f4]",
                size === "sm" && "text-sm",
                size === "md" && "text-base",
                size === "lg" && "text-xl"
              )}
            >
              AGRONOVA
            </span>
            <span className="rounded bg-lime-400/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-lime-300 border border-lime-400/25">
              AI
            </span>
          </div>
          {showTagline && (
            <p className="truncate text-[10px] font-medium uppercase tracking-[0.16em] text-emerald-200/70">
              The Intelligence Behind Every Harvest
            </p>
          )}
        </div>
      )}
    </div>
  );
}
