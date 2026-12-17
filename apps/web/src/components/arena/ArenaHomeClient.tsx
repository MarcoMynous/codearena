"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bot,
  Code2,
  KeyRound,
  Shield,
  ShieldCheck,
  Swords,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/shell/AppShell";
import {
  ArenaBattleStage,
  type ArenaBotOption,
  type ArenaMatchRecord,
} from "@/components/arena/ArenaBattleStage";

interface ArenaHomeClientProps {
  user: {
    handle: string;
    planTier: string;
  };
  bots: ArenaBotOption[];
  recentMatches: ArenaMatchRecord[];
  botLiveRating: {
    rating: number;
    matchesPlayed: number;
    tier: string;
  };
}

const UPCOMING_GAMES = [
  { name: "Swarm Defense", cat: "Cooperative Algorithmic Defense", status: "CONCEPT" },
  { name: "Maze Runner", cat: "Pathfinding Speed Competition", status: "CONCEPT" },
];

export function ArenaHomeClient({
  user,
  bots,
  recentMatches,
  botLiveRating,
}: ArenaHomeClientProps) {
  const router = useRouter();
  const [roomCode, setRoomCode] = useState("");
  const [joiningRoom, setJoiningRoom] = useState(false);
  const [roomNotice, setRoomNotice] = useState<string | null>(null);
  const botCount = bots.length;

  async function handleJoinRoom() {
    if (!roomCode.trim()) {
      setRoomNotice("Enter a room code (e.g. ARENA-7K2M) to join.");
      return;
    }
    setJoiningRoom(true);
    setRoomNotice(null);
    try {
      const res = await fetch("/api/duels/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomCode: roomCode.trim() }),
      });
      const data = (await res.json()) as { duelId?: string; error?: string };
      if (!res.ok || !data.duelId) {
        setRoomNotice(data.error ?? "Could not join room.");
        return;
      }
      router.push(`/arena/match/${data.duelId}`);
    } catch {
      setRoomNotice("Network error while joining room.");
    } finally {
      setJoiningRoom(false);
    }
  }

  return (
    <AppShell sectionLabel="Arena" user={user}>
      {/* Arena Header */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11.5px] font-bold uppercase tracking-widest text-[#F97316]">
            Season 01 / Compete
          </div>
          <h1 className="mt-1 font-display text-[36px] font-bold tracking-tight text-[#111111]">
            The Arena.
          </h1>
          <p className="mt-1 text-[15px] text-[#3F3F46]">
            Your algorithms. Your opponents. Your reputation.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 font-mono text-[11.5px]">
          <span className="rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 font-semibold text-[#059669]">
            ● Season 01 Active
          </span>
          <span className="rounded-full border border-[#E5E5E0] bg-white px-3 py-1 font-semibold text-[#52525B]">
            {botCount} bot{botCount === 1 ? "" : "s"} in Studio
          </span>
        </div>
      </section>

      {/* Featured Competitive Banner */}
      <section className="mt-6 flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-[#111111] px-7 py-7 text-white">
        <div className="max-w-[580px]">
          <span className="rounded-full bg-[#F97316]/20 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#FDBA74]">
            Fair Play Guaranteed
          </span>
          <h2 className="mt-2.5 font-display text-[26px] font-bold sm:text-[30px]">
            Make every line count.
          </h2>
          <p className="mt-1 text-[14px] text-[#A1A1AA]">
            Challenge programmers around the world in real-time Coding Duels or
            autonomous GridPulse arenas with identical deterministic rules.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/arena/battles"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#F97316] px-5 text-[13.5px] font-semibold text-white hover:bg-[#EA580C]"
          >
            Quick Match
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/arena/rules"
            className="inline-flex h-10 items-center rounded-xl border border-white/20 px-4 text-[13.5px] font-semibold text-white hover:bg-white/10"
          >
            How It Works
          </Link>
        </div>
      </section>

      {/* Playable Live Bot Battle Stage & Replay Viewer */}
      <ArenaBattleStage
        bots={bots}
        initialMatches={recentMatches}
        initialRating={botLiveRating}
      />

      {/* Two Equal Primary Competition Cards */}
      <section className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="flex flex-col justify-between rounded-2xl border border-[#E5E5E0] bg-white p-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#EA580C]">
                <Code2 className="h-3.5 w-3.5" />
                Coding Duels
              </span>
              <span className="font-mono text-[11px] text-[#71717A]">
                STANDARD DUEL · 20 MIN
              </span>
            </div>
            <h2 className="mt-3.5 font-display text-[24px] font-bold">
              Programmer vs. Programmer
            </h2>
            <p className="mt-1 text-[14px] text-[#3F3F46]">
              Solve the same unseen algorithmic problem head-to-head. First
              fully accepted submission wins with live opponent test progress.
            </p>
            <div className="mt-4 overflow-hidden rounded-xl border border-[#E5E5E0] bg-[#141416] font-mono text-[11.5px] text-[#E4E4E7]">
              <div className="flex items-center justify-between border-b border-white/10 bg-[#1C1C1F] px-3 py-1.5 text-[10.5px] text-[#A1A1AA]">
                <span>duel_solution.py</span>
                <span className="text-[#10B981]">● First Accepted Wins</span>
              </div>
              <pre className="p-3 leading-relaxed">
                <code>{`def solve(n, edges):
  # Live test progress: 12/12
  return shortest_path(n, edges)`}</code>
              </pre>
            </div>
            <div className="mt-3 rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] p-3 font-mono text-[11.5px] text-[#3F3F46]">
              Ranked AI Policy: <strong className="text-[#E11D48]">Strictly Prohibited</strong> &middot; Live Opponent Progress
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link
              href="/arena/duels"
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#F97316] px-4 text-[13.5px] font-semibold text-white hover:bg-[#EA580C]"
            >
              Enter Coding Arena
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/arena/rules"
              className="inline-flex h-10 items-center justify-center rounded-xl border border-[#E5E5E0] bg-white px-4 text-[13px] font-semibold text-[#111111] hover:bg-[#FAF9F6]"
            >
              How Duels Work
            </Link>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#E5E5E0] bg-white p-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#2563EB]">
                <Bot className="h-3.5 w-3.5" />
                Bot Battles · GridPulse
              </span>
              <span className="font-mono text-[11px] text-[#71717A]">
                1V1 · VERSION LOCKED
              </span>
            </div>
            <h2 className="mt-3.5 font-display text-[24px] font-bold">
              Algorithm vs. Algorithm
            </h2>
            <p className="mt-1 text-[14px] text-[#3F3F46]">
              Deploy an immutable validated bot version into live 1v1 GridPulse
              arenas or register it for the 24/7 automated ladder.
            </p>
            <div className="mt-4 flex items-center justify-between gap-4 rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] p-3">
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: 28 }).map((_, i) => {
                  const isA = [0, 1, 2, 7, 8, 14].includes(i);
                  const isB = [12, 13, 19, 20, 26, 27].includes(i);
                  const isOrb = i === 10 || i === 17;
                  return (
                    <div
                      key={i}
                      className={`flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border ${
                        isA
                          ? "border-[#F97316]/50 bg-[#F97316]/25"
                          : isB
                            ? "border-[#2563EB]/50 bg-[#2563EB]/20"
                            : "border-[#E5E5E0] bg-white"
                      }`}
                    >
                      {isOrb && <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />}
                    </div>
                  );
                })}
              </div>
              <div className="text-right font-mono text-[11.5px]">
                <div className="font-bold text-[#111111]">
                  {botLiveRating.tier === "Unranked"
                    ? `Unranked (${botLiveRating.matchesPlayed}/5)`
                    : `${botLiveRating.rating} ELO · ${botLiveRating.tier}`}
                </div>
                <div className="text-[#71717A]">
                  {botCount} bot{botCount === 1 ? "" : "s"} in Studio
                </div>
                <div className="text-[#059669]">● 100ms / tick cap</div>
              </div>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link
              href="/arena/battles"
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#111111] px-4 text-[13.5px] font-semibold text-white hover:bg-[#27272A]"
            >
              Enter Bot Arena
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/studio/docs/gridpulse"
              className="inline-flex h-10 items-center justify-center rounded-xl border border-[#E5E5E0] bg-white px-4 text-[13px] font-semibold text-[#111111] hover:bg-[#FAF9F6]"
            >
              Explore Games
            </Link>
          </div>
        </div>
      </section>

      {/* Competition Formats (3 Cards) */}
      <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-5">
          <Swords className="h-5 w-5 text-[#F97316]" />
          <h3 className="mt-2.5 font-display text-[18px] font-bold">Ranked</h3>
          <p className="mt-1 text-[13.5px] text-[#52525B]">
            Prove your skill and climb independent ELO ladders. Complete 5
            placement matches per pool to establish your rank.
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-5">
          <Shield className="h-5 w-5 text-[#059669]" />
          <h3 className="mt-2.5 font-display text-[18px] font-bold">Casual</h3>
          <p className="mt-1 text-[13.5px] text-[#52525B]">
            Compete freely without rating pressure. Ideal for testing new
            strategies or learning unfamiliar algorithms.
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-5">
          <Users className="h-5 w-5 text-[#2563EB]" />
          <h3 className="mt-2.5 font-display text-[18px] font-bold">Private</h3>
          <p className="mt-1 text-[13.5px] text-[#52525B]">
            Challenge friends with shareable invitation links and room codes.
            Unranked by default to prevent rating manipulation.
          </p>
        </div>
      </section>

      {/* Create / Join Private Room Strip */}
      <section className="mt-6 rounded-2xl border border-[#E5E5E0] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <KeyRound className="h-5 w-5 text-[#2563EB]" />
            <div>
              <strong className="font-display text-[16px] text-[#111111]">
                Private Room Lobby
              </strong>
              <p className="text-[13px] text-[#52525B]">
                Enter an invitation code (e.g. ARENA-7K2M) to join a friend&apos;s
                match.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              placeholder="ARENA-XXXX"
              className="h-9 w-36 rounded-lg border border-[#E5E5E0] bg-[#FAF9F6] px-3 font-mono text-[12.5px] uppercase outline-none focus:border-[#F97316]"
            />
            <button
              type="button"
              disabled={joiningRoom}
              onClick={handleJoinRoom}
              className="h-9 rounded-lg bg-[#111111] px-4 text-[12.5px] font-semibold text-white hover:bg-[#27272A] disabled:opacity-60"
            >
              {joiningRoom ? "Joining…" : "Join Room"}
            </button>
          </div>
        </div>
        {roomNotice && (
          <p className="mt-2.5 font-mono text-[12px] text-[#2563EB]">
            {roomNotice}
          </p>
        )}
      </section>

      {/* Explore Programming Games */}
      <section className="mt-7">
        <h2 className="font-display text-[20px] font-bold text-[#111111]">
          Explore Programming Games
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-4">
          <Link
            href="/arena/battles"
            className="rounded-2xl border-[1.5px] border-[#F97316] bg-white p-5 transition-colors hover:bg-[#FFF7ED]/50"
          >
            <span className="rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#059669]">
              Flagship · Live
            </span>
            <h3 className="mt-2.5 font-display text-[18px] font-bold">
              GridPulse
            </h3>
            <p className="mt-1 text-[12.5px] text-[#52525B]">
              15×15 Territory &amp; Energy Control. Python, JS &amp; TS.
            </p>
          </Link>
          <Link
            href="/arena/flagheist"
            className="rounded-2xl border-[1.5px] border-[#2563EB] bg-white p-5 transition-colors hover:bg-[#EFF6FF]/50"
          >
            <span className="rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#059669]">
              New · Live
            </span>
            <h3 className="mt-2.5 font-display text-[18px] font-bold">
              FlagHeist
            </h3>
            <p className="mt-1 text-[12.5px] text-[#52525B]">
              15×15 Capture the Flag with DASH &amp; TAG mechanics.
            </p>
          </Link>
          {UPCOMING_GAMES.map((g) => (
            <div
              key={g.name}
              className="rounded-2xl border border-[#E5E5E0] bg-white/75 p-5 opacity-80"
            >
              <span className="rounded-full border border-[#E5E5E0] bg-[#EFECE6] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#71717A]">
                {g.status}
              </span>
              <h3 className="mt-2.5 font-display text-[18px] font-bold text-[#3F3F46]">
                {g.name}
              </h3>
              <p className="mt-1 text-[12.5px] text-[#71717A]">{g.cat}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Fair Play Rules Strip (A16) */}
      <section className="mt-6 flex items-start gap-3 rounded-2xl border border-[#E5E5E0] bg-white p-5 text-[13px] text-[#3F3F46]">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#059669]" />
        <div>
          <strong className="text-[#111111]">
            Competition Rules &amp; Fair Play (A16):
          </strong>{" "}
          AI-generated solutions are prohibited during ranked Coding Duels.
          Practice AI assistance is permitted in Studio. Paid memberships never
          provide extra time, energy, or judging priority.
        </div>
      </section>
    </AppShell>
  );
}
