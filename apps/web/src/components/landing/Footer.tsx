"use client";

import React from "react";
import { BrandLogo } from "./BrandLogo";

interface FooterProps {
  onOpenAuth: () => void;
}

export function Footer({ onOpenAuth }: FooterProps) {
  return (
    <footer className="mt-14 border-t border-[#E5E5E0] bg-white py-12 text-[13.5px] text-[#71717A]">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-7">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <a
              href="#"
              className="inline-flex items-center gap-2.5 font-display text-[17px] font-bold text-[#111111]"
            >
              <BrandLogo size={22} />
              CodeArena
            </a>
            <p className="mt-3 max-w-[290px] text-[13px] leading-relaxed">
              Competitive Coding Duels, autonomous programming arenas,
              interactive algorithm tracks, and community-built coding games.
            </p>
          </div>

          <div>
            <h4 className="mb-3 font-mono text-[11.5px] font-bold uppercase tracking-wider text-[#111111]">
              Platform
            </h4>
            <ul className="space-y-2">
              <li><a href="#arena" className="hover:text-[#111111]">Studio</a></li>
              <li><a href="#modes" className="hover:text-[#111111]">Coding Duels &amp; Bot Battles</a></li>
              <li><a href="#ladder" className="hover:text-[#111111]">Ranked Ladder</a></li>
              <li><a href="#courses" className="hover:text-[#111111]">Skill Tracks</a></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 font-mono text-[11.5px] font-bold uppercase tracking-wider text-[#111111]">
              Developers
            </h4>
            <ul className="space-y-2">
              <li><a href="#arena" className="hover:text-[#111111]">GridPulse Rules</a></li>
              <li><a href="#modes" className="hover:text-[#111111]">@codearena/sdk</a></li>
              <li><a href="#faq" className="hover:text-[#111111]">Sandbox Security</a></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 font-mono text-[11.5px] font-bold uppercase tracking-wider text-[#111111]">
              Organizations
            </h4>
            <ul className="space-y-2">
              <li><a href="#pricing" className="hover:text-[#111111]">Edu &amp; Bootcamps</a></li>
              <li><a href="#pricing" className="hover:text-[#111111]">Hiring Leagues</a></li>
              <li><a href="#faq" className="hover:text-[#111111]">FAQ</a></li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="hover:text-[#111111]"
                >
                  Sign in
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFECE6] pt-6 text-[12.5px]">
          <span>&copy; 2026 CodeArena. All rights reserved.</span>
          <span className="font-mono text-[11.5px]">
            Turborepo &middot; Better Auth Magic Link &middot; Python 3 &amp; TypeScript Sandbox
          </span>
        </div>
      </div>
    </footer>
  );
}
