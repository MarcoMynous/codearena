"use client";

import React, { useEffect, useRef } from "react";

export interface LabPlayerView {
  userId: string;
  handle: string;
  color: string;
  x: number;
  y: number;
  ready: boolean;
  connected: boolean;
  isHost: boolean;
  nearTerminal: boolean;
}

interface CodeImpostorLabCanvasProps {
  players: LabPlayerView[];
  myUserId: string;
  doorLocked: boolean;
  onTerminalClick?: () => void;
}

const WORLD_W = 800;
const WORLD_H = 480;
const TERMINAL = { x: 300, y: 132 };
const DOOR = { x: 390, y: 185, w: 22, h: 110 };

export function CodeImpostorLabCanvas({
  players,
  myUserId,
  doorLocked,
  onTerminalClick,
}: CodeImpostorLabCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playersRef = useRef<LabPlayerView[]>(players);
  const doorLockedRef = useRef<boolean>(doorLocked);
  const interpRef = useRef<Map<string, { x: number; y: number }>>(new Map());
  const doorOpenAnimRef = useRef<number>(doorLocked ? 0 : 1);

  playersRef.current = players;
  doorLockedRef.current = doorLocked;

  useEffect(() => {
    let rafId = 0;

    const render = (timeMs: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Smoothly animate door sliding open (0 = locked, 1 = open)
      const targetDoor = doorLockedRef.current ? 0 : 1;
      doorOpenAnimRef.current += (targetDoor - doorOpenAnimRef.current) * 0.14;

      // Background exterior (dark architectural blueprint slate)
      ctx.fillStyle = "#18181B";
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);

      // Walkable Room Floors (Editorial Stone + subtle 40px drafting grid)
      const zones = [
        { x: 40, y: 60, w: 300, h: 360, label: "ROOM A · CONTROL BAY" },
        { x: 340, y: 185, w: 120, h: 110, label: "CORRIDOR" },
        { x: 460, y: 60, w: 300, h: 360, label: "ROOM B · REACTOR VAULT" },
      ];

      for (const z of zones) {
        ctx.fillStyle = "#F7F6F3";
        ctx.fillRect(z.x, z.y, z.w, z.h);

        // Subtle 40px grid
        ctx.strokeStyle = "#E5E5E0";
        ctx.lineWidth = 1;
        for (let gx = z.x; gx <= z.x + z.w; gx += 40) {
          ctx.beginPath();
          ctx.moveTo(gx, z.y);
          ctx.lineTo(gx, z.y + z.h);
          ctx.stroke();
        }
        for (let gy = z.y; gy <= z.y + z.h; gy += 40) {
          ctx.beginPath();
          ctx.moveTo(z.x, gy);
          ctx.lineTo(z.x + z.w, gy);
          ctx.stroke();
        }

        // Room architectural label
        ctx.fillStyle = "#A1A1AA";
        ctx.font = "700 10px JetBrains Mono, monospace";
        ctx.textAlign = "left";
        ctx.fillText(z.label, z.x + 12, z.y + 20);
      }

      // Outer architectural walls outline
      ctx.strokeStyle = "#3F3F46";
      ctx.lineWidth = 4;
      ctx.strokeRect(40, 60, 300, 360);
      ctx.strokeRect(460, 60, 300, 360);
      ctx.strokeRect(340, 185, 120, 110);
      // Clear doorway seams so corridor flows cleanly into Room A & Room B
      ctx.fillStyle = "#F7F6F3";
      ctx.fillRect(337, 187, 6, 106);
      ctx.fillRect(457, 187, 6, 106);

      // Power conduit cable from Terminal -> Door
      ctx.strokeStyle = doorLockedRef.current ? "#F97316" : "#10B981";
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(TERMINAL.x, TERMINAL.y + 18);
      ctx.lineTo(TERMINAL.x, 240);
      ctx.lineTo(DOOR.x + DOOR.w / 2, 240);
      ctx.stroke();
      ctx.setLineDash([]);

      // Programmable Computer Terminal
      const me = playersRef.current.find((p) => p.userId === myUserId);
      const pulse = 0.5 + 0.5 * Math.sin(timeMs / 240);

      if (me?.nearTerminal) {
        ctx.strokeStyle = `rgba(249, 115, 22, ${0.35 + pulse * 0.45})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(TERMINAL.x, TERMINAL.y, 28 + pulse * 4, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Terminal desk & glowing screen
      ctx.fillStyle = "#111111";
      ctx.fillRect(TERMINAL.x - 18, TERMINAL.y - 14, 36, 28);
      ctx.fillStyle = doorLockedRef.current ? "#F97316" : "#10B981";
      ctx.fillRect(TERMINAL.x - 13, TERMINAL.y - 9, 26, 14);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 8px JetBrains Mono, monospace";
      ctx.textAlign = "center";
      ctx.fillText(">_", TERMINAL.x, TERMINAL.y + 1);

      if (me?.nearTerminal) {
        ctx.fillStyle = "#111111";
        ctx.fillRect(TERMINAL.x - 58, TERMINAL.y - 42, 116, 20);
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "700 10px JetBrains Mono, monospace";
        ctx.textAlign = "center";
        ctx.fillText("[E] OPEN TERMINAL", TERMINAL.x, TERMINAL.y - 29);
      }

      // Sliding Steel Corridor Door (splits top & bottom halves as doorOpenAnimRef -> 1)
      const openRatio = doorOpenAnimRef.current;
      const halfH = (DOOR.h / 2) * (1 - openRatio);
      if (halfH > 1.5) {
        ctx.fillStyle = doorLockedRef.current ? "#27272A" : "#065F46";
        ctx.fillRect(DOOR.x, DOOR.y, DOOR.w, halfH);
        ctx.fillRect(DOOR.x, DOOR.y + DOOR.h - halfH, DOOR.w, halfH);

        ctx.strokeStyle = doorLockedRef.current ? "#F97316" : "#10B981";
        ctx.lineWidth = 2;
        ctx.strokeRect(DOOR.x, DOOR.y, DOOR.w, halfH);
        ctx.strokeRect(DOOR.x, DOOR.y + DOOR.h - halfH, DOOR.w, halfH);
      }

      // Door status pill above corridor
      ctx.fillStyle = doorLockedRef.current ? "#E11D48" : "#059669";
      ctx.fillRect(DOOR.x - 24, DOOR.y - 24, 70, 16);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 9.5px JetBrains Mono, monospace";
      ctx.textAlign = "center";
      ctx.fillText(
        doorLockedRef.current ? "LOCKED" : "UNLOCKED",
        DOOR.x + DOOR.w / 2,
        DOOR.y - 13,
      );

      // Reactor Vault Goal Beacon in Room B
      ctx.strokeStyle = doorLockedRef.current ? "#D4D4CE" : "#10B981";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(620, 240, 24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = doorLockedRef.current ? "#A1A1AA" : "#059669";
      ctx.font = "700 9px JetBrains Mono, monospace";
      ctx.textAlign = "center";
      ctx.fillText("VAULT CORE", 620, 243);

      // Players (with smooth client-side interpolation)
      for (const p of playersRef.current) {
        const cur = interpRef.current.get(p.userId) ?? { x: p.x, y: p.y };
        cur.x += (p.x - cur.x) * 0.28;
        cur.y += (p.y - cur.y) * 0.28;
        interpRef.current.set(p.userId, cur);

        ctx.save();
        if (!p.connected) ctx.globalAlpha = 0.4;

        // Ground shadow
        ctx.fillStyle = "rgba(0,0,0,0.16)";
        ctx.beginPath();
        ctx.ellipse(cur.x, cur.y + 12, 13, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        // Local player highlight ring
        if (p.userId === myUserId) {
          ctx.strokeStyle = "#111111";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cur.x, cur.y, 18, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Character body
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(cur.x, cur.y, 14, 0, Math.PI * 2);
        ctx.fill();

        // Visor accent
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(cur.x - 6, cur.y - 5, 12, 5);

        // Handle nametag
        ctx.fillStyle = "#111111";
        ctx.font = "700 11px JetBrains Mono, monospace";
        ctx.textAlign = "center";
        ctx.fillText(
          p.connected ? `@${p.handle}` : `@${p.handle} (offline)`,
          cur.x,
          cur.y - 22,
        );
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [myUserId]);

  return (
    <canvas
      ref={canvasRef}
      width={WORLD_W}
      height={WORLD_H}
      onClick={onTerminalClick}
      className="mx-auto w-full max-w-[860px] rounded-2xl border border-[#27272A] shadow-2xl"
    />
  );
}
