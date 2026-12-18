"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Bot,
  Code2,
  Flame,
  LogOut,
  Plus,
  Search,
  Swords,
  Trophy,
  X,
} from "lucide-react";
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
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [quickPlayOpen, setQuickPlayOpen] = useState(false);
  const [qpMode, setQpMode] = useState<"duel" | "bot">("duel");
  const [qpFormat, setQpFormat] = useState<"ranked" | "casual" | "private">("ranked");
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((o) => !o);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
        setQuickPlayOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  const quickLinks = [
    { label: "Dashboard Overview", href: "/dashboard", group: "Overview" },
    { label: "The Studio — Problems & Bot IDE", href: "/studio", group: "Studio" },
    { label: "Interactive Courses & Skill Tracks", href: "/courses", group: "Learn" },
    { label: "Problem Library — Algorithmic Practice", href: "/studio/problems", group: "Studio" },
    { label: "GridPulse API Documentation", href: "/studio/docs/gridpulse", group: "Docs" },
    { label: "FlagHeist API Documentation", href: "/studio/docs/flagheist", group: "Docs" },
    { label: "The Arena — Competition Lobby", href: "/arena", group: "Arena" },
    { label: "Games Lab — Code Impostor Prototype", href: "/games", group: "Games" },
    { label: "Coding Duel Configuration (A02)", href: "/arena/duels", group: "Arena" },
    { label: "Bot Battle Arena — GridPulse (A03)", href: "/arena/battles", group: "Arena" },
    { label: "FlagHeist Arena — Capture the Flag", href: "/arena/flagheist", group: "Arena" },
    { label: "Competition Rules & Fair Play (A16)", href: "/arena/rules", group: "Arena" },
    { label: "The Ladder — Live Rankings", href: "/leaderboard", group: "Ladder" },
    { label: "24/7 Automated Bot Ladder (L10/L11)", href: "/leaderboard/bots/gridpulse", group: "Ladder" },
    { label: "Rank Hierarchy & Progression (L03)", href: "/leaderboard/progression", group: "Ladder" },
    { label: `Public Profile (@${user.handle})`, href: `/u/${user.handle}`, group: "Profile" },
    { label: "Pricing & Regional Plans", href: "/pricing", group: "Billing" },
  ].filter((item) =>
    item.label.toLowerCase().includes(cmdQuery.trim().toLowerCase()),
  );

  return (
    <div className="bg-drafting-grid min-h-screen pb-28">
      {/* Top Utility Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E5E5E0] bg-[#F7F6F3]/90 backdrop-blur-md">
        <div className="mx-auto flex h-[60px] max-w-[1360px] items-center justify-between gap-4 px-5 sm:px-8">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2.5 font-display text-[17px] font-bold text-[#111111]"
          >
            <BrandLogo size={22} />
            <span>CodeArena</span>
            <span className="hidden font-mono text-[11.5px] font-medium text-[#71717A] sm:inline">
              / {sectionLabel}
            </span>
          </Link>

          {/* Center Global Search Trigger */}
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className="hidden h-9 w-full max-w-[300px] items-center justify-between rounded-xl border border-[#E5E5E0] bg-white px-3 text-[12.5px] text-[#71717A] transition-colors hover:border-[#C7C7BF] md:flex"
          >
            <span className="inline-flex items-center gap-2">
              <Search className="h-3.5 w-3.5" />
              Search anything...
            </span>
            <kbd className="rounded border border-[#E5E5E0] bg-[#F7F6F3] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#52525B]">
              ⌘K
            </kbd>
          </button>

          {/* Right Utilities */}
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1 rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#EA580C] lg:inline-flex">
              <Flame className="h-3.5 w-3.5" />
              1d
            </span>

            <Link
              href="/studio"
              className="hidden h-8 items-center gap-1 rounded-lg bg-[#111111] px-3 text-[12px] font-semibold text-white hover:bg-[#27272A] sm:inline-flex"
            >
              <Plus className="h-3.5 w-3.5" />
              New
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5E0] bg-white text-[#3F3F46] hover:text-[#111111]"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#F97316]" />
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-10 z-50 w-72 rounded-xl border border-[#E5E5E0] bg-white p-3.5 shadow-xl">
                  <div className="flex items-center justify-between border-b border-[#EFECE6] pb-2">
                    <strong className="font-display text-[13.5px]">Notifications</strong>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="font-mono text-[10.5px] text-[#71717A] hover:text-[#111111]"
                    >
                      Close
                    </button>
                  </div>
                  <div className="mt-2.5 rounded-lg bg-[#FAF9F6] p-2.5 text-[12.5px] text-[#3F3F46]">
                    <strong className="text-[#111111]">Welcome to Season 01!</strong>
                    <p className="mt-0.5 text-[12px] text-[#71717A]">
                      Your Arena identity @{user.handle} and starter bot are ready.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <Link
              href={`/u/${user.handle}`}
              className="rounded-full border border-[#E5E5E0] bg-white px-3 py-1 font-mono text-[12px] font-semibold text-[#111111] transition-colors hover:border-[#F97316]"
            >
              @{user.handle}
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sign out"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E5E5E0] bg-white px-2.5 text-[12px] font-semibold text-[#3F3F46] transition-colors hover:bg-[#FAF9F6] hover:text-[#111111]"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1360px] px-5 pt-7 sm:px-8">{children}</main>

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
        <button
          type="button"
          onClick={() => setQuickPlayOpen(true)}
          className="rounded-full bg-[#F97316] px-4 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#EA580C]"
        >
          Quick Play
        </button>
      </nav>

      {/* Command Palette (Cmd+K) */}
      {cmdOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setCmdOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#111111]/35 p-4 pt-24 backdrop-blur-sm"
        >
          <div className="w-full max-w-[480px] overflow-hidden rounded-2xl border border-[#E5E5E0] bg-white shadow-2xl">
            <div className="flex items-center gap-2.5 border-b border-[#E5E5E0] px-4 py-3">
              <Search className="h-4 w-4 text-[#71717A]" />
              <input
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Jump to Overview, Studio, Arena, Ladder..."
                className="w-full bg-transparent text-[14px] text-[#111111] outline-none"
              />
              <button type="button" onClick={() => setCmdOpen(false)}>
                <X className="h-4 w-4 text-[#71717A]" />
              </button>
            </div>
            <div className="p-2">
              {quickLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setCmdOpen(false)}
                  className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium text-[#111111] hover:bg-[#F7F6F3]"
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-[10.5px] uppercase text-[#71717A]">
                    {item.group}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2-Step Quick Play Modal */}
      {quickPlayOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setQuickPlayOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/35 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-[460px] rounded-2xl border border-[#E5E5E0] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Swords className="h-5 w-5 text-[#F97316]" />
                <h3 className="font-display text-[20px] font-bold">Quick Play</h3>
              </div>
              <button type="button" onClick={() => setQuickPlayOpen(false)}>
                <X className="h-4 w-4 text-[#71717A]" />
              </button>
            </div>

            <div className="mt-4">
              <div className="mb-2 font-mono text-[11px] font-bold uppercase text-[#71717A]">
                1. Choose Competitive Experience
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setQpMode("duel")}
                  className={`rounded-xl border p-3.5 text-left ${
                    qpMode === "duel"
                      ? "border-[#F97316] bg-[#FFF7ED]"
                      : "border-[#E5E5E0] bg-[#FAF9F6]"
                  }`}
                >
                  <Code2 className="h-4 w-4 text-[#F97316]" />
                  <div className="mt-2 font-display text-[14.5px] font-bold">Coding Duel</div>
                  <div className="text-[11.5px] text-[#52525B]">1v1 algorithms</div>
                </button>
                <button
                  type="button"
                  onClick={() => setQpMode("bot")}
                  className={`rounded-xl border p-3.5 text-left ${
                    qpMode === "bot"
                      ? "border-[#2563EB] bg-[#EFF6FF]"
                      : "border-[#E5E5E0] bg-[#FAF9F6]"
                  }`}
                >
                  <Bot className="h-4 w-4 text-[#2563EB]" />
                  <div className="mt-2 font-display text-[14.5px] font-bold">Bot Battle</div>
                  <div className="text-[11.5px] text-[#52525B]">GridPulse 1v1</div>
                </button>
              </div>
            </div>

            <div className="mt-4">
              <div className="mb-2 font-mono text-[11px] font-bold uppercase text-[#71717A]">
                2. Select Format
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(["ranked", "casual", "private"] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setQpFormat(fmt)}
                    className={`rounded-xl border py-2.5 text-[12.5px] font-semibold capitalize ${
                      qpFormat === fmt
                        ? "border-[#111111] bg-[#111111] text-white"
                        : "border-[#E5E5E0] bg-[#FAF9F6] text-[#3F3F46]"
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setQuickPlayOpen(false)}
                className="h-10 rounded-xl border border-[#E5E5E0] px-4 text-[13px] font-semibold"
              >
                Cancel
              </button>
              <Link
                href={qpMode === "duel" ? `/arena/duels?format=${qpFormat}` : `/arena/battles?format=${qpFormat}`}
                onClick={() => setQuickPlayOpen(false)}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#F97316] px-5 text-[13px] font-semibold text-white hover:bg-[#EA580C]"
              >
                Continue to Arena
                <Trophy className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
