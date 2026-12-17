"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { FLAGHEIST_CONFIG, type FlagHeistFrame } from "@codearena/game-core";

interface FlagHeistCanvasProps {
  botAName: string;
  botBName: string;
  walls: Array<[number, number]>;
  frames: FlagHeistFrame[];
}

const SPEEDS = [0.5, 1, 2, 4] as const;

export function FlagHeistCanvas({
  botAName,
  botBName,
  walls,
  frames,
}: FlagHeistCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tickIdx, setTickIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);

  const frame = frames[tickIdx] ?? frames[0];

  useEffect(() => {
    setTickIdx(0);
    setPlaying(true);
  }, [frames]);

  useEffect(() => {
    if (!playing || frames.length === 0) return;
    const ms = Math.max(40, Math.round(200 / speed));
    const id = window.setInterval(() => {
      setTickIdx((prev) => (prev >= frames.length - 1 ? 0 : prev + 1));
    }, ms);
    return () => window.clearInterval(id);
  }, [playing, speed, frames.length]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !frame) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const N = FLAGHEIST_CONFIG.gridSize;
    const cell = canvas.width / N;
    const wallSet = new Set(walls.map(([x, y]) => `${x},${y}`));

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw grid + walls + home bases
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const isWall = wallSet.has(`${x},${y}`);
        const isBaseA =
          x === FLAGHEIST_CONFIG.baseA[0] && y === FLAGHEIST_CONFIG.baseA[1];
        const isBaseB =
          x === FLAGHEIST_CONFIG.baseB[0] && y === FLAGHEIST_CONFIG.baseB[1];

        ctx.fillStyle = isWall
          ? "#3F3F46"
          : isBaseA
            ? "#FFEDD5"
            : isBaseB
              ? "#DBEAFE"
              : "#F7F6F3";
        ctx.fillRect(x * cell, y * cell, cell, cell);
        ctx.strokeStyle = "#E5E5E0";
        ctx.lineWidth = 0.75;
        ctx.strokeRect(x * cell, y * cell, cell, cell);

        if (isBaseA || isBaseB) {
          ctx.strokeStyle = isBaseA ? "#F97316" : "#2563EB";
          ctx.lineWidth = 2;
          ctx.strokeRect(x * cell + 2, y * cell + 2, cell - 4, cell - 4);
        }
      }
    }

    // Center dividing line
    ctx.strokeStyle = "rgba(17,17,17,0.12)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw flags when sitting at base
    const drawFlag = (pos: [number, number], color: string) => {
      const cx = (pos[0] + 0.5) * cell;
      const cy = (pos[1] + 0.5) * cell;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(cx, cy - cell * 0.34);
      ctx.lineTo(cx + cell * 0.3, cy);
      ctx.lineTo(cx, cy + cell * 0.34);
      ctx.lineTo(cx - cell * 0.3, cy);
      ctx.closePath();
      ctx.fill();
    };

    if (!frame.botB.carryingFlag) drawFlag(frame.flagA, "#F97316");
    if (!frame.botA.carryingFlag) drawFlag(frame.flagB, "#2563EB");

    // Draw TAG shockwave
    if (frame.tagEvent) {
      ctx.strokeStyle = frame.tagEvent.by === "A" ? "#F97316" : "#2563EB";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(
        (frame.tagEvent.x + 0.5) * cell,
        (frame.tagEvent.y + 0.5) * cell,
        cell * 1.1,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
    }

    // Draw Bots
    const drawBot = (
      x: number,
      y: number,
      color: string,
      carrying: boolean,
      label: string,
    ) => {
      const cx = (x + 0.5) * cell;
      const cy = (y + 0.5) * cell;
      if (carrying) {
        ctx.strokeStyle = "#F59E0B";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, cell * 0.46, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cx, cy, cell * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 11px JetBrains Mono, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, cx, cy);
    };

    drawBot(frame.botA.x, frame.botA.y, "#F97316", frame.botA.carryingFlag, "A");
    drawBot(frame.botB.x, frame.botB.y, "#2563EB", frame.botB.carryingFlag, "B");
  }, [frame, walls]);

  if (!frame) return null;

  return (
    <div className="rounded-xl border border-[#E5E5E0] bg-white p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[12px]">
        <div>
          <strong className="text-[#F97316]">{botAName}</strong>:{" "}
          <span className="font-bold">{frame.capturesA} flags</span> (E:
          {frame.botA.energy})
        </div>
        <span className="rounded-md bg-[#EFECE6] px-2 py-0.5 text-[11px] font-bold">
          T{String(frame.tick).padStart(3, "0")} / {frames.length}
        </span>
        <div>
          <strong className="text-[#2563EB]">{botBName}</strong>:{" "}
          <span className="font-bold">{frame.capturesB} flags</span> (E:
          {frame.botB.energy})
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={420}
        height={420}
        className="mx-auto w-full max-w-[420px] rounded-lg border border-[#E5E5E0]"
      />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setTickIdx((t) => Math.max(0, t - 1));
            }}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5E0] hover:bg-[#FAF9F6]"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#111111] px-3 text-[12px] font-semibold text-white"
          >
            {playing ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
            {playing ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setTickIdx((t) => Math.min(frames.length - 1, t + 1));
            }}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5E0] hover:bg-[#FAF9F6]"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>
        </div>

        <input
          type="range"
          min={0}
          max={Math.max(0, frames.length - 1)}
          value={tickIdx}
          onChange={(e) => {
            setPlaying(false);
            setTickIdx(Number(e.target.value));
          }}
          className="h-1.5 flex-1 accent-[#F97316]"
        />

        <button
          type="button"
          onClick={() =>
            setSpeed((s) => SPEEDS[(SPEEDS.indexOf(s) + 1) % SPEEDS.length]!)
          }
          className="h-8 rounded-lg border border-[#E5E5E0] px-2.5 font-mono text-[11px] font-bold hover:bg-[#FAF9F6]"
        >
          {speed}×
        </button>
      </div>
    </div>
  );
}
