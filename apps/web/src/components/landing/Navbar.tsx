"use client";

import React from "react";
import Link from "next/link";
import { BrandLogo } from "./BrandLogo";

const NAV_LINKS = [
  { href: "#arena", label: "Arena" },
  { href: "#modes", label: "Modes" },
  { href: "#courses", label: "Courses" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E5E0] bg-[#F7F6F3]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-7">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 font-display text-[18px] font-bold tracking-tight text-[#111111]"
        >
          <BrandLogo size={24} />
          <span>CodeArena</span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 rounded-full border border-[#E5E5E0] bg-white p-1 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-[#3F3F46] transition-colors hover:bg-[#F7F6F3] hover:text-[#111111]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/sign-in"
            className="inline-flex h-9 items-center rounded-lg px-3.5 text-[13.5px] font-semibold text-[#111111] transition-colors hover:bg-[#EFECE6]"
          >
            Sign in
          </Link>
          <Link
            href="/sign-in"
            className="inline-flex h-9 items-center rounded-lg bg-[#F97316] px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#EA580C]"
          >
            Start coding
          </Link>
        </div>
      </div>
    </header>
  );
}
