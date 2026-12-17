"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bot,
  ExternalLink,
  Loader2,
  Pause,
  Play,
  RefreshCw,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { getRankTier } from "@codearena/game-core";
import { AppShell } from "@/components/shell/AppShell";

interface AutomatedEntryView {
  id: string;
  botId: string;
  botName: string;
  language: string;
  versionNumber: number;
  status: string;
  lastMatchAt: string | null;
}

interface AutoLeaderboardRow {
  userId: string;
  handle: string;
  botName: string;
  versionNumber: number;
  status: string;
  rating: number;
  matchesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
}

interface AutoMatchRow {
  id: string;
  botName: string;
  opponentLabel: string;
  winner: string;
  scoreA: number;
  scoreB: number;
  eloBefore: number;
  eloAfter: number;
  eloDelta: number;
  seed: number;
}

interface AutomatedBotLadderClientProps {
  user: {
    handle: string;
    planTier: string;
  };
  myBots: Array<{
    id: string;
    name: string;
    language: string;
    deployedVersionNumber: number | null;
  }>;
  myEntry: AutomatedEntryView | null;
  myAutoRating: {
    rating: number;
    peakRating: number;
    matchesPlayed: number;
    wins: number;
    losses: number;
    draws: number;
  };
  standings: AutoLeaderboardRow[];
  recentMatches: AutoMatchRow[];
}

export function AutomatedBotLadderClient({
  user,
  myBots,
  myEntry: initialEntry,
  myAutoRating: initialRating,
  standings,
  recentMatches: initialMatches,
}: AutomatedBotLadderClientProps) {
  const router = useRouter();
  const [entry, setEntry] = useState<AutomatedEntryView | null>(initialEntry);
  const [selectedBotId, setSelectedBotId] = useState<string>(
    initialEntry?.botId ?? myBots[0]?.id ?? "",
  );
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [runningMatch, setRunningMatch] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rating, setRating] = useState(initialRating);
  const [recentMatches, setRecentMatches] = useState(initialMatches);

  const myTier = getRankTier(rating.rating, rating.matchesPlayed);

  async function handleRegisterOrReplace() {
    if (!selectedBotId) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/ladder/automated", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ botId: selectedBotId }),
      });
      const data = (await res.json()) as {
        id?: string;
        botName?: string;
        versionNumber?: number;
        status?: string;
        replaced?: boolean;
        error?: string;
      };
      if (!res.ok || !data.id) {
        setError(data.error ?? "Failed to update automated entry.");
        return;
      }
      const chosen = myBots.find((b) => b.id === selectedBotId);
      setEntry({
        id: data.id,
        botId: selectedBotId,
        botName: data.botName ?? chosen?.name ?? "Bot",
        language: chosen?.language ?? "javascript",
        versionNumber: data.versionNumber ?? 1,
        status: data.status ?? "ACTIVE",
        lastMatchAt: entry?.lastMatchAt ?? null,
      });
      setNotice(
        data.replaced
          ? `Replaced automated entry with ${data.botName} v${data.versionNumber}. Persistent automated ELO preserved.`
          : `Registered ${data.botName} v${data.versionNumber} into the 24/7 Automated Ladder!`,
      );
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStatus() {
    if (!entry) return;
    setToggling(true);
    setError(null);
    const nextStatus = entry.status === "ACTIVE" ? "PAUSED" : "ACTIVE";
    try {
      const res = await fetch("/api/ladder/automated", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        setError("Could not update slot status.");
        return;
      }
      setEntry({ ...entry, status: nextStatus });
      router.refresh();
    } finally {
      setToggling(false);
    }
  }

  async function handleRunScheduledMatch() {
    setRunningMatch(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/ladder/automated/run", {
        method: "POST",
      });
      const data = (await res.json()) as {
        matchId?: string;
        seed?: number;
        winner?: string;
        scoreA?: number;
        scoreB?: number;
        eloBefore?: number;
        eloAfter?: number;
        eloDelta?: number;
        matchesPlayed?: number;
        botName?: string;
        opponentLabel?: string;
        error?: string;
      };
      if (!res.ok || !data.matchId) {
        setError(data.error ?? "Failed to execute automated match.");
        return;
      }

      setRating((prev) => ({
        ...prev,
        rating: data.eloAfter ?? prev.rating,
        peakRating: Math.max(prev.peakRating, data.eloAfter ?? prev.rating),
        matchesPlayed: data.matchesPlayed ?? prev.matchesPlayed + 1,
        wins: prev.wins + (data.winner === "A" ? 1 : 0),
        losses: prev.losses + (data.winner === "B" ? 1 : 0),
        draws: prev.draws + (data.winner === "DRAW" ? 1 : 0),
      }));

      setRecentMatches((prev) => [
        {
          id: data.matchId!,
          botName: data.botName ?? entry?.botName ?? "Bot",
          opponentLabel: data.opponentLabel ?? "Opponent",
          winner: data.winner ?? "DRAW",
          scoreA: data.scoreA ?? 0,
          scoreB: data.scoreB ?? 0,
          eloBefore: data.eloBefore ?? 1200,
          eloAfter: data.eloAfter ?? 1200,
          eloDelta: data.eloDelta ?? 0,
          seed: data.seed ?? 0,
        },
        ...prev,
      ]);
      setNotice(
        `Automated match finished (${data.scoreA}–${data.scoreB}, ${
          (data.eloDelta ?? 0) >= 0 ? `+${data.eloDelta}` : data.eloDelta
        } ELO). Replay saved!`,
      );
      router.refresh();
    } finally {
      setRunningMatch(false);
    }
  }

  return (
    <AppShell sectionLabel="Ladder / Automated Bots" user={user}>
      <div className="mb-4 flex items-center justify-between">
        <Link
          href="/leaderboard"
          className="inline-flex items-center gap-1.5 font-mono text-[12px] font-semibold text-[#52525B] hover:text-[#111111]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Ladder
        </Link>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#059669]">
          <ShieldCheck className="h-3.5 w-3.5" />
          1 Active Slot All Tiers (Free / Pro / Creator)
        </span>
      </div>

      {/* Header */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11.5px] font-bold uppercase tracking-widest text-[#2563EB]">
            Screens L10 &amp; L11 / 24/7 Automated Bot Ladder
          </div>
          <h1 className="mt-1 font-display text-[34px] font-bold tracking-tight text-[#111111]">
            GridPulse Automated Ladder.
          </h1>
          <p className="mt-1 max-w-[680px] text-[14.5px] text-[#3F3F46]">
            Lock an immutable bot version into your persistent automated slot.
            Competes strictly in the separate{" "}
            <code>bot:gridpulse:automated</code> ELO pool.
          </p>
        </div>
        <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-2.5 text-right font-mono text-[12px]">
          <div className="text-[10px] uppercase text-[#2563EB]">
            Your Automated Rating
          </div>
          <div className="font-display text-[22px] font-bold text-[#111111]">
            {rating.matchesPlayed > 0 ? rating.rating : "—"}{" "}
            <span className="text-[13px] text-[#2563EB]">({myTier})</span>
          </div>
          <div className="text-[11px] text-[#52525B]">
            {rating.wins}W · {rating.losses}L · {rating.draws}D
          </div>
        </div>
      </section>

      {/* L11 Persistent Entry Management Card */}
      <section className="mt-6 rounded-2xl border border-[#E5E5E0] bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFECE6] pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[10.5px] font-bold uppercase text-[#2563EB]">
              <Bot className="h-3.5 w-3.5" />
              Persistent Entry Management (L11)
            </span>
            <h2 className="mt-2 font-display text-[20px] font-bold">
              {entry
                ? `${entry.botName} v${entry.versionNumber}`
                : "No Automated Bot Registered"}
            </h2>
            <p className="mt-0.5 text-[13px] text-[#52525B]">
              {entry
                ? `Status: ${entry.status} · Immutable code locked · Studio edits never alter this entry until replaced.`
                : "Select a GridPulse bot below to register your persistent automated ladder entry."}
            </p>
          </div>

          {entry && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={toggling}
                onClick={handleToggleStatus}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] px-3.5 text-[12.5px] font-semibold text-[#111111] hover:bg-[#EFECE6]"
              >
                {entry.status === "ACTIVE" ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    Pause Slot
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 text-[#059669]" />
                    Resume Slot
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={runningMatch || entry.status !== "ACTIVE"}
                onClick={handleRunScheduledMatch}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#F97316] px-4 text-[12.5px] font-semibold text-white hover:bg-[#EA580C] disabled:opacity-50"
              >
                {runningMatch ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Zap className="h-3.5 w-3.5" />
                )}
                Run Automated Match Now
              </button>
            </div>
          )}
        </div>

        {/* Register / Replace Selector */}
        {myBots.length === 0 ? (
          <div className="mt-4 flex items-center justify-between rounded-xl border border-dashed border-[#E5E5E0] bg-[#FAF9F6] p-4">
            <span className="text-[13px] text-[#52525B]">
              Create a bot in Studio first to register for the Automated Ladder.
            </span>
            <Link
              href="/studio"
              className="rounded-lg bg-[#111111] px-3.5 py-2 text-[12.5px] font-semibold text-white"
            >
              Open Studio
            </Link>
          </div>
        ) : (
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <div className="min-w-[240px] flex-1">
              <label className="block font-mono text-[10.5px] font-semibold uppercase text-[#71717A]">
                {entry ? "Replace Locked Version (Preserves ELO)" : "Select Bot to Lock"}
              </label>
              <select
                value={selectedBotId}
                onChange={(e) => setSelectedBotId(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] px-3 text-[13px] font-semibold text-[#111111] outline-none"
              >
                {myBots.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.language})
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={handleRegisterOrReplace}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#111111] px-5 text-[13px] font-semibold text-white hover:bg-[#27272A] disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              {entry ? "Replace Locked Version" : "Register Automated Entry"}
            </button>
          </div>
        )}

        {notice && (
          <div className="mt-3.5 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-2.5 font-mono text-[12px] text-[#065F46]">
            {notice}
          </div>
        )}
        {error && (
          <div className="mt-3.5 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-4 py-2.5 font-mono text-[12px] text-[#E11D48]">
            {error}
          </div>
        )}
      </section>

      {/* L10 Automated Standings & Recent Replays */}
      <section className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-6 lg:col-span-7">
          <h2 className="font-display text-[19px] font-bold">
            Automated Standings (L10)
          </h2>
          {standings.length === 0 ? (
            <p className="mt-3 text-[13.5px] text-[#71717A]">
              No bots registered yet. Register yours above to claim #1!
            </p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#E5E5E0] font-mono text-[10.5px] uppercase text-[#71717A]">
                    <th className="py-2 pr-3">Pos</th>
                    <th className="py-2 pr-3">Bot Entry</th>
                    <th className="py-2 pr-3">Owner</th>
                    <th className="py-2 pr-3">ELO</th>
                    <th className="py-2">W/L</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE6]">
                  {standings.map((row, idx) => (
                    <tr key={row.userId}>
                      <td className="py-3 pr-3 font-mono font-bold">#{idx + 1}</td>
                      <td className="py-3 pr-3 font-semibold">
                        {row.botName}{" "}
                        <span className="font-mono text-[11px] text-[#2563EB]">
                          v{row.versionNumber}
                        </span>
                      </td>
                      <td className="py-3 pr-3 font-mono text-[12px] text-[#52525B]">
                        <Link
                          href={`/u/${row.handle}`}
                          className="hover:text-[#F97316] hover:underline"
                        >
                          @{row.handle}
                        </Link>
                      </td>
                      <td className="py-3 pr-3 font-mono font-bold">{row.rating}</td>
                      <td className="py-3 font-mono text-[12px] text-[#52525B]">
                        {row.wins}W–{row.losses}L
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-6 lg:col-span-5">
          <h2 className="font-display text-[19px] font-bold">
            Recent Automated Battles
          </h2>
          {recentMatches.length === 0 ? (
            <p className="mt-3 text-[13.5px] text-[#71717A]">
              Run an automated match above to generate your first shareable
              replay.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-[#EFECE6]">
              {recentMatches.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-2 py-3 text-[12.5px]"
                >
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-[#111111]">
                      <span
                        className={
                          m.winner === "A"
                            ? "mr-1.5 font-mono text-[#059669]"
                            : m.winner === "B"
                              ? "mr-1.5 font-mono text-[#E11D48]"
                              : "mr-1.5 font-mono text-[#71717A]"
                        }
                      >
                        {m.winner === "A" ? "W" : m.winner === "B" ? "L" : "D"}
                      </span>
                      {m.scoreA}–{m.scoreB} vs {m.opponentLabel}
                    </div>
                    <div className="font-mono text-[11px] text-[#71717A]">
                      {m.eloAfter} ELO (
                      {m.eloDelta >= 0 ? `+${m.eloDelta}` : m.eloDelta})
                    </div>
                  </div>
                  <Link
                    href={`/replays/${m.id}`}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#E5E5E0] bg-[#FAF9F6] px-2.5 py-1 font-mono text-[11px] font-semibold hover:bg-[#EFECE6]"
                  >
                    Replay
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </AppShell>
  );
}
