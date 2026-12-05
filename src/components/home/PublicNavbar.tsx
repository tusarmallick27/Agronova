"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";
import { AgronovaLogo } from "@/components/ui/AgronovaLogo";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "#home", label: "Home" },
  { href: "#about", label: "About" },
  { href: "#features", label: "Features" },
  { href: "#technology", label: "AI Technology" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#contact", label: "Contact" },
];

export function PublicNavbar({
  isAuthenticated,
}: {
  isAuthenticated: boolean;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-40 transition-all duration-300",
          scrolled ? "py-2.5 px-3 sm:px-6" : "py-4 px-3 sm:px-6"
        )}
      >
        <div
          className={cn(
            "mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-2xl px-4 py-2.5 sm:px-5 transition-all duration-300",
            scrolled
              ? "border border-[#23D18B]/25 bg-[#071F17]/82 backdrop-blur-2xl shadow-[0_16px_42px_rgba(0,0,0,0.55)]"
              : "border border-[#23D18B]/15 bg-[#071F17]/52 backdrop-blur-xl"
          )}
        >
          {/* Left: AGRONOVA Logo + Tagline */}
          <a href="#home" className="min-w-0 shrink-0">
            <AgronovaLogo size="sm" showTagline />
          </a>

          {/* Center: Smooth Scroll Navigation */}
          <nav
            aria-label="Primary Homepage Navigation"
            className="hidden lg:flex items-center gap-1"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-xl px-3 py-2 text-xs font-medium text-[#A8C3AE] hover:bg-[#176B3A]/25 hover:text-[#F1F7EF] transition"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right: Sign In + Get Started */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            {isAuthenticated ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B7F52A] to-[#23D18B] px-4 py-2 text-xs font-bold text-[#071F17] shadow-[0_0_24px_rgba(183,245,42,0.3)] hover:brightness-105 transition"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-xl border border-[#23D18B]/30 bg-[#0B3022]/65 px-4 py-2 text-xs font-semibold text-[#F1F7EF] hover:border-[#B7F52A]/50 hover:bg-[#176B3A]/35 transition"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B7F52A] to-[#23D18B] px-4 py-2 text-xs font-bold text-[#071F17] shadow-[0_0_24px_rgba(183,245,42,0.3)] hover:brightness-105 transition"
                >
                  <span>Get Started</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#23D18B]/25 bg-[#0B3022]/75 text-[#F1F7EF] lg:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Mobile Animated Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 right-0 z-50 flex w-[285px] flex-col border-l border-[#23D18B]/25 bg-[#071F17]/96 p-5 backdrop-blur-2xl lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-[#23D18B]/15 pb-4">
                <AgronovaLogo size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-lg p-1.5 text-[#A8C3AE] hover:bg-[#176B3A]/25 hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="mt-5 flex-1 space-y-1.5">
                {NAV_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#F1F7EF]/90 hover:bg-[#176B3A]/30 hover:text-[#B7F52A] transition"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>

              <div className="space-y-2.5 border-t border-[#23D18B]/15 pt-4">
                {isAuthenticated ? (
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#B7F52A] to-[#23D18B] py-2.5 text-sm font-bold text-[#071F17]"
                  >
                    <span>Open Dashboard</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="block w-full rounded-xl border border-[#23D18B]/30 bg-[#0B3022]/80 py-2.5 text-center text-sm font-semibold text-[#F1F7EF]"
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileOpen(false)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#B7F52A] to-[#23D18B] py-2.5 text-sm font-bold text-[#071F17]"
                    >
                      <span>Get Started</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
