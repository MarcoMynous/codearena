"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { authClient } from "@codearena/auth/client";
import { BrandLogo } from "@/components/landing/BrandLogo";

interface AppShellProps {
  sectionLabel: string;
  user: {
    handle: string;
    planTier: string;
  };
  children: React.ReactNode;
}

const DOCK_ITEMS = [
  { href: "/dashboard", label: "Overview" },
  { href: "/studio", label: "Studio" },
  { href: "/arena", label: "Arena" },
  { href: "/leaderboard", label: "Ladder" },
];

export function AppShell({ sectionLabel, user, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <div className="bg-drafting-grid min-h-screen pb-28">
      <header className="sticky top-0 z-30 border-b border-[#E5E5E0] bg-[#F7F6F3]/90 backdrop-blur-md">
        <div className="mx-auto flex h-[58px] max-w-[1280px] items-center justify-between px-5 sm:px-8">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2.5 font-display text-[17px] font-bold text-[#111111]"
          >
            <BrandLogo size={22} />
            <span>CodeArena</span>
            <span className="font-mono text-[11.5px] font-medium text-[#71717A]">
              / {sectionLabel}
            </span>
          </Link>

          <div className="flex items-center gap-2.5">
            <span className="hidden rounded-full border border-[#E5E5E0] bg-white px-2.5 py-1 font-mono text-[11px] font-semibold uppercase text-[#3F3F46] sm:inline-block">
              {user.planTier} TIER
            </span>
            <span className="rounded-full border border-[#E5E5E0] bg-white px-3 py-1 font-mono text-[12px] font-semibold text-[#111111]">
              @{user.handle}
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E5E5E0] bg-white px-3 text-[12.5px] font-semibold text-[#3F3F46] transition-colors hover:bg-[#FAF9F6] hover:text-[#111111]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-5 pt-8 sm:px-8">
        {children}
      </main>

      {/* Bottom-Center Floating Glassmorphic Dock */}
      <nav
        aria-label="Application navigation"
        className="fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/15 bg-[#111111]/92 p-1.5 shadow-2xl backdrop-blur-md"
      >
        {DOCK_ITEMS.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-full px-3.5 py-2 text-[12.5px] font-semibold transition-colors ${
                active
                  ? "bg-white/15 text-white"
                  : "text-[#A1A1AA] hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
        <Link
          href="/arena"
          className="rounded-full bg-[#F97316] px-4 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#EA580C]"
        >
          Quick Play
        </Link>
      </nav>
    </div>
  );
}
