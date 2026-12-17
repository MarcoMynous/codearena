"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";

const GRID_N = 11;
const ORBS: Array<[number, number]> = [
  [5, 2],
  [5, 8],
  [2, 5],
  [8, 5],
];

export function GridPulseCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [playing, setPlaying] = useState(true);
  const [tick, setTick] = useState(24);
  const [scoreA, setScoreA] = useState(14);
  const [scoreB, setScoreB] = useState(12);

  const stateRef = useRef({
    tick: 1,
    botA: { x: 1, y: 1 },
    botB: { x: GRID_N - 2, y: GRID_N - 2 },
    territory: { "1,1": "A", [`${GRID_N - 2},${GRID_N - 2}`]: "B" } as Record<
      string,
      "A" | "B"
    >,
    pulseRing: null as null | { x: number; y: number; team: "A" | "B"; r: number },
  });

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cell = canvas.width / GRID_N;
    const { territory, botA, botB, pulseRing } = stateRef.current;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let x = 0; x < GRID_N; x++) {
      for (let y = 0; y < GRID_N; y++) {
        const owner = territory[`${x},${y}`];
        ctx.fillStyle =
          owner === "A"
            ? "rgba(249, 115, 22, 0.22)"
            : owner === "B"
              ? "rgba(37, 99, 235, 0.20)"
              : "#F7F6F3";
        ctx.fillRect(x * cell + 1, y * cell + 1, cell - 2, cell - 2);

        ctx.strokeStyle =
          owner === "A"
            ? "rgba(249, 115, 22, 0.45)"
            : owner === "B"
              ? "rgba(37, 99, 235, 0.42)"
              : "#E5E5E0";
        ctx.lineWidth = 1;
        ctx.strokeRect(x * cell + 1, y * cell + 1, cell - 2, cell - 2);
      }
    }

    for (const [ox, oy] of ORBS) {
      ctx.fillStyle = "#10B981";
      ctx.beginPath();
      ctx.arc(ox * cell + cell / 2, oy * cell + cell / 2, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    if (pulseRing) {
      ctx.strokeStyle =
        pulseRing.team === "A"
          ? "rgba(249, 115, 22, 0.8)"
          : "rgba(37, 99, 235, 0.8)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(
        pulseRing.x * cell + cell / 2,
        pulseRing.y * cell + cell / 2,
        pulseRing.r * cell,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
      pulseRing.r += 0.55;
      if (pulseRing.r > 2.2) stateRef.current.pulseRing = null;
    }

    const drawBot = (bot: { x: number; y: number }, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(bot.x * cell + 4, bot.y * cell + 4, cell - 8, cell - 8, 5);
      ctx.fill();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    };

    drawBot(botA, "#F97316");
    drawBot(botB, "#2563EB");
  };

  const resetSim = () => {
    stateRef.current = {
      tick: 1,
      botA: { x: 1, y: 1 },
      botB: { x: GRID_N - 2, y: GRID_N - 2 },
      territory: { "1,1": "A", [`${GRID_N - 2},${GRID_N - 2}`]: "B" },
      pulseRing: null,
    };
    setTick(1);
    setScoreA(1);
    setScoreB(1);
    draw();
  };

  const stepSim = () => {
    const s = stateRef.current;
    if (s.tick >= 150) {
      resetSim();
      return;
    }
    const dirs: Array<[number, number]> = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];

    const moveBot = (bot: { x: number; y: number }, key: "A" | "B") => {
      const valid = dirs
        .map(([dx, dy]) => [bot.x + dx, bot.y + dy] as [number, number])
        .filter(([x, y]) => x >= 0 && y >= 0 && x < GRID_N && y < GRID_N);
      const unclaimed = valid.filter(([x, y]) => s.territory[`${x},${y}`] !== key);
      const pool = unclaimed.length > 0 ? unclaimed : valid;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      if (!pick) return;
      bot.x = pick[0];
      bot.y = pick[1];
      s.territory[`${bot.x},${bot.y}`] = key;
    };

    moveBot(s.botA, "A");
    moveBot(s.botB, "B");

    if (s.tick % 14 === 0) {
      const isB = s.tick % 28 === 0;
      const target = isB ? s.botB : s.botA;
      const team: "A" | "B" = isB ? "B" : "A";
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const nx = target.x + dx;
          const ny = target.y + dy;
          if (nx >= 0 && ny >= 0 && nx < GRID_N && ny < GRID_N) {
            s.territory[`${nx},${ny}`] = team;
          }
        }
      }
      s.pulseRing = { x: target.x, y: target.y, team, r: 0.4 };
    }

    s.tick += 1;

    let a = 0;
    let b = 0;
    for (const val of Object.values(s.territory)) {
      if (val === "A") a += 1;
      else b += 1;
    }

    setTick(s.tick);
    setScoreA(a);
    setScoreB(b);
    draw();
  };

  useEffect(() => {
    for (let i = 0; i < 20; i++) {
      stepSim();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(stepSim, 320);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);

  const total = Math.max(1, scoreA + scoreB);
  const pctA = Math.round((scoreA / total) * 100);
  const pctB = 100 - pctA;

  return (
    <div className="flex flex-col bg-white">
      <div className="flex items-center justify-between border-b border-[#E5E5E0] bg-[#FAF9F6] px-4 py-2.5 text-xs">
        <strong className="font-display text-[13px] text-[#111111]">
          GridPulse 1v1
        </strong>
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] text-[#71717A]">
            TICK {String(tick).padStart(3, "0")}/150
          </span>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause simulation" : "Play simulation"}
            className="inline-flex items-center gap-1 rounded-md border border-[#E5E5E0] bg-white px-2 py-1 font-mono text-[11px] font-semibold text-[#111111] hover:bg-[#F7F6F3]"
          >
            {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {playing ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            onClick={resetSim}
            aria-label="Reset simulation"
            className="inline-flex items-center justify-center rounded-md border border-[#E5E5E0] bg-white p-1 text-[#71717A] hover:text-[#111111]"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-3.5 p-4">
        <canvas
          ref={canvasRef}
          width={256}
          height={256}
          className="rounded-lg border border-[#E5E5E0] bg-[#F7F6F3]"
        />
        <div className="w-full max-w-[256px]">
          <div className="mb-1 flex justify-between font-mono text-[11px] font-bold">
            <span className="text-[#F97316]">TEAM A: {scoreA}</span>
            <span className="text-[#2563EB]">TEAM B: {scoreB}</span>
          </div>
          <div className="flex h-2 w-full overflow-hidden rounded-full bg-[#EFECE6]">
            <div
              className="bg-[#F97316] transition-all duration-200"
              style={{ width: `${pctA}%` }}
            />
            <div
              className="bg-[#2563EB] transition-all duration-200"
              style={{ width: `${pctB}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
