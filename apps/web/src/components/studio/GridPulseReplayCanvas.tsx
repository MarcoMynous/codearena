"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play, SkipBack, SkipForward } from "lucide-react";
import type { GridPulseFrame } from "@codearena/game-core";

interface GridPulseReplayCanvasProps {
  botAName: string;
  botBName: string;
  walls: Array<[number, number]>;
  frames: GridPulseFrame[];
  activeTickIndex: number;
  onTickChange: (idx: number) => void;
}

const SPEEDS = [0.5, 1, 2, 4] as const;

export function GridPulseReplayCanvas({
  botAName,
  botBName,
  walls,
  frames,
  activeTickIndex,
  onTickChange,
}: GridPulseReplayCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);

  const frame = frames[activeTickIndex] ?? frames[0];

  useEffect(() => {
    if (!playing || frames.length === 0) return;
    const intervalMs = Math.max(40, Math.round(220 / speed));
    const id = window.setInterval(() => {
      onTickChange(activeTickIndex >= frames.length - 1 ? 0 : activeTickIndex + 1);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [playing, speed, activeTickIndex, frames.length, onTickChange]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !frame) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const N = 15;
    const cell = canvas.width / N;
    const wallSet = new Set(walls.map(([x, y]) => `${x},${y}`));

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const isWall = wallSet.has(`${x},${y}`);
        const owner = frame.territory[y]?.[x];
        let fill = "#F7F6F3";
        let stroke = "#E5E5E0";
        if (isWall) {
          fill = "#3F3F46";
          stroke = "#27272A";
        } else if (owner === "A") {
          fill = "rgba(249, 115, 22, 0.24)";
          stroke = "rgba(249, 115, 22, 0.45)";
        } else if (owner === "B") {
          fill = "rgba(37, 99, 235, 0.22)";
          stroke = "rgba(37, 99, 235, 0.42)";
        }
        ctx.fillStyle = fill;
        ctx.fillRect(x * cell + 1, y * cell + 1, cell - 2, cell - 2);
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1;
        ctx.strokeRect(x * cell + 1, y * cell + 1, cell - 2, cell - 2);
      }
    }

    // Energy Orbs
    for (const [ox, oy] of frame.orbs) {
      ctx.fillStyle = "#10B981";
      ctx.beginPath();
      ctx.arc(ox * cell + cell / 2, oy * cell + cell / 2, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pulse 3x3 highlight rings
    for (const p of frame.pulses) {
      ctx.strokeStyle =
        p.team === "A" ? "rgba(249, 115, 22, 0.9)" : "rgba(37, 99, 235, 0.9)";
      ctx.lineWidth = 2.2;
      ctx.strokeRect(
        (p.x - 1) * cell + 1,
        (p.y - 1) * cell + 1,
        cell * 3 - 2,
        cell * 3 - 2,
      );
    }

    // Bots
    const drawBot = (bx: number, by: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(bx * cell + 3, by * cell + 3, cell - 6, cell - 6, 4);
      ctx.fill();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    };
    drawBot(frame.botA.x, frame.botA.y, "#F97316");
    drawBot(frame.botB.x, frame.botB.y, "#2563EB");
  }, [frame, walls]);

  if (!frame) {
    return (
      <div className="flex h-[360px] items-center justify-center rounded-xl border border-dashed border-[#E5E5E0] bg-[#FAF9F6] font-mono text-[12.5px] text-[#71717A]">
        Click ▶ Run Simulation to execute your bot on GridPulse 15×15.
      </div>
    );
  }

  const total = Math.max(1, frame.scoreA + frame.scoreB);
  const pctA = Math.round((frame.scoreA / total) * 100);

  return (
    <div className="space-y-3">
      {/* Telemetry HUD */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] px-3.5 py-2 text-[12.5px]">
        <div>
          <span className="font-bold text-[#EA580C]">■ {botAName}</span>
          <span className="ml-2 font-mono">
            <strong>{frame.scoreA}</strong> · ⚡{frame.botA.energy}/6
          </span>
        </div>
        <span className="font-mono text-[11.5px] font-bold text-[#111111]">
          TICK {String(frame.tick).padStart(3, "0")} / {frames.length}
        </span>
        <div>
          <span className="mr-2 font-mono">
            ⚡{frame.botB.energy}/6 · <strong>{frame.scoreB}</strong>
          </span>
          <span className="font-bold text-[#2563EB]">■ {botBName}</span>
        </div>
      </div>

      {/* Territory Tug-of-War Bar */}
      <div className="flex h-2 w-full overflow-hidden rounded-full bg-[#EFECE6]">
        <div className="bg-[#F97316] transition-all duration-150" style={{ width: `${pctA}%` }} />
        <div className="bg-[#2563EB] transition-all duration-150" style={{ width: `${100 - pctA}%` }} />
      </div>

      {/* 15x15 Canvas */}
      <div className="flex justify-center">
        <canvas
          ref={canvasRef}
          width={330}
          height={330}
          className="rounded-xl border border-[#E5E5E0] bg-[#F7F6F3]"
        />
      </div>

      {/* Playback Controls */}
      <div className="flex items-center gap-2 rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] px-3 py-2">
        <button
          type="button"
          onClick={() => {
            setPlaying(false);
            onTickChange(Math.max(0, activeTickIndex - 1));
          }}
          aria-label="Previous tick"
          className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E5E5E0] bg-white text-[#111111]"
        >
          <SkipBack className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex h-7 items-center gap-1 rounded-md bg-[#111111] px-2.5 text-[11.5px] font-semibold text-white"
        >
          {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          {playing ? "Pause" : "Play"}
        </button>
        <button
          type="button"
          onClick={() => {
            setPlaying(false);
            onTickChange(Math.min(frames.length - 1, activeTickIndex + 1));
          }}
          aria-label="Next tick"
          className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E5E5E0] bg-white text-[#111111]"
        >
          <SkipForward className="h-3.5 w-3.5" />
        </button>

        <input
          type="range"
          min={0}
          max={Math.max(0, frames.length - 1)}
          value={activeTickIndex}
          onChange={(e) => {
            setPlaying(false);
            onTickChange(Number(e.target.value));
          }}
          className="flex-1 accent-[#F97316]"
        />

        <button
          type="button"
          onClick={() => {
            const idx = SPEEDS.indexOf(speed);
            setSpeed(SPEEDS[(idx + 1) % SPEEDS.length]!);
          }}
          className="rounded-md border border-[#E5E5E0] bg-white px-2 py-1 font-mono text-[11px] font-bold text-[#111111]"
        >
          {speed}×
        </button>
      </div>
    </div>
  );
}
