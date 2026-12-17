"use client";

import React, { useState } from "react";
import { Check, ArrowRight, ShieldCheck } from "lucide-react";
import {
  REGIONAL_PRICING_CATALOG,
  SUPPORTED_REGIONS,
  type BillingInterval,
  type RegionCode,
} from "@codearena/billing";

interface PricingSectionProps {
  onOpenAuth: () => void;
}

export function PricingSection({ onOpenAuth }: PricingSectionProps) {
  const [region, setRegion] = useState<RegionCode>("NG");
  const [interval, setInterval] = useState<BillingInterval>("month");

  const entry = REGIONAL_PRICING_CATALOG[region];

  return (
    <section id="pricing" className="py-14">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-7">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <div className="font-mono text-[11.5px] font-semibold uppercase tracking-widest text-[#F97316]">
              Never Pay-to-Win · Regional Pricing
            </div>
            <h2 className="mt-2 font-display text-[28px] font-bold tracking-tight text-[#111111] sm:text-[34px]">
              Fair competition for everyone. Pro tools for power players.
            </h2>
            <p className="mt-2 max-w-[620px] text-[15px] text-[#3F3F46]">
              Paid plans never grant extra CPU time, extra energy, or in-match
              advantages. Every ranked bot competes on identical 100ms sandbox
              limits.
            </p>
          </div>

          {/* Region + Billing Interval Controls */}
          <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[#E5E5E0] bg-white p-2">
            <select
              aria-label="Select billing region"
              value={region}
              onChange={(e) => setRegion(e.target.value as RegionCode)}
              className="rounded-lg bg-[#F7F6F3] px-3 py-1.5 text-[13px] font-semibold text-[#111111] outline-none"
            >
              {SUPPORTED_REGIONS.map((code) => {
                const item = REGIONAL_PRICING_CATALOG[code];
                return (
                  <option key={code} value={code}>
                    {item.flag} {item.countryName} ({item.currency})
                  </option>
                );
              })}
            </select>

            <div className="inline-flex rounded-lg bg-[#EFECE6] p-0.5">
              <button
                type="button"
                onClick={() => setInterval("month")}
                className={`rounded-md px-3 py-1 text-[12.5px] font-semibold transition-colors ${
                  interval === "month"
                    ? "bg-[#111111] text-white"
                    : "text-[#3F3F46]"
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setInterval("year")}
                className={`rounded-md px-3 py-1 text-[12.5px] font-semibold transition-colors ${
                  interval === "year"
                    ? "bg-[#111111] text-white"
                    : "text-[#3F3F46]"
                }`}
              >
                Annual (2 mo free)
              </button>
            </div>
          </div>
        </div>

        <p className="mt-3 flex items-center gap-2 font-mono text-[11.5px] text-[#71717A]">
          <span
            className={
              entry.isLaunchLive
                ? "font-bold text-[#059669]"
                : "font-bold text-[#D97706]"
            }
          >
            {entry.isLaunchLive ? "PAYSTACK LIVE" : "PROVISIONAL CATALOG"}
          </span>
          <span>— {entry.note}</span>
        </p>

        {/* 3 Membership Cards */}
        <div className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* FREE */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E5E5E0] bg-white p-7">
            <div>
              <div className="flex items-center justify-between">
                <strong className="font-display text-[20px]">Free</strong>
                <span className="rounded-full border border-[#E5E5E0] bg-[#EFECE6] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#3F3F46]">
                  Play
                </span>
              </div>
              <div className="mt-4 border-b border-[#EFECE6] pb-4">
                <span className="font-display text-[38px] font-bold">
                  {entry.display.free}
                </span>
                <span className="ml-1.5 text-[14px] text-[#71717A]">
                  / month
                </span>
                <div className="mt-1 font-mono text-[11.5px] text-[#71717A]">
                  Free forever · Reach Legend #1 free
                </div>
              </div>
              <ul className="mt-5 space-y-2.5 text-[13.5px] text-[#3F3F46]">
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                  <span>Unlimited ranked Coding Duels &amp; Bot Battles</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                  <span>3 saved bots &amp; 100 Studio practice runs / mo</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                  <span>1 active 24/7 automated ladder slot per game</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                  <span>Free public programmer profile &amp; Track 1 course</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={onOpenAuth}
              className="mt-7 h-10 w-full rounded-xl border border-[#E5E5E0] bg-white text-[13.5px] font-semibold text-[#111111] transition-colors hover:bg-[#FAF9F6]"
            >
              Start free
            </button>
          </div>

          {/* PRO */}
          <div className="flex flex-col justify-between rounded-2xl border-[1.5px] border-[#F97316] bg-white p-7 shadow-[0_18px_36px_-14px_rgba(249,115,22,0.2)]">
            <div>
              <div className="flex items-center justify-between">
                <strong className="font-display text-[20px]">Pro</strong>
                <span className="rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#EA580C]">
                  Most Popular
                </span>
              </div>
              <div className="mt-4 border-b border-[#EFECE6] pb-4">
                <span className="font-display text-[38px] font-bold">
                  {interval === "month"
                    ? entry.display.proMonth
                    : entry.display.proYear}
                </span>
                <span className="ml-1.5 text-[14px] text-[#71717A]">
                  / {interval === "month" ? "month" : "year"}
                </span>
                <div className="mt-1 font-mono text-[11.5px] text-[#71717A]">
                  {interval === "month"
                    ? `Or ${entry.display.proYear} / year (2 months free)`
                    : `${entry.display.proYearMonthlyEq} / mo equivalent · Billed annually`}
                </div>
              </div>
              <ul className="mt-5 space-y-2.5 text-[13.5px] text-[#3F3F46]">
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F97316]" />
                  <span>
                    <strong>30 saved bots</strong>, version diffs &amp; 1,000 runs/mo
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F97316]" />
                  <span>
                    <strong>30 AI Intelligence reviews</strong> / mo (post-match only)
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F97316]" />
                  <span>Batch simulation lab (100 scenarios) &amp; tick profiler</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F97316]" />
                  <span>All interactive courses, certificates &amp; private rooms</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={onOpenAuth}
              className="mt-7 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[#F97316] text-[13.5px] font-semibold text-white transition-colors hover:bg-[#EA580C]"
            >
              Upgrade to Pro
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* CREATOR */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E5E5E0] bg-white p-7">
            <div>
              <div className="flex items-center justify-between">
                <strong className="font-display text-[20px]">Creator</strong>
                <span className="rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#2563EB]">
                  Beta
                </span>
              </div>
              <div className="mt-4 border-b border-[#EFECE6] pb-4">
                <span className="font-display text-[38px] font-bold">
                  {interval === "month"
                    ? entry.display.creatorMonth
                    : entry.display.creatorYear}
                </span>
                <span className="ml-1.5 text-[14px] text-[#71717A]">
                  / {interval === "month" ? "month" : "year"}
                </span>
                <div className="mt-1 font-mono text-[11.5px] text-[#71717A]">
                  {interval === "month"
                    ? `Or ${entry.display.creatorYear} / year (2 months free)`
                    : `${entry.display.creatorYearMonthlyEq} / mo equivalent · Billed annually`}
                </div>
              </div>
              <ul className="mt-5 space-y-2.5 text-[13.5px] text-[#3F3F46]">
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                  <span>
                    Everything in Pro + <strong>100 bots</strong> &amp; 3,000 runs/mo
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                  <span>Build &amp; publish custom games via @codearena/sdk</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                  <span>Host branded community ladders &amp; custom rulesets</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                  <span>Future marketplace eligibility (85% creator share)</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={onOpenAuth}
              className="mt-7 h-10 w-full rounded-xl bg-[#111111] text-[13.5px] font-semibold text-white transition-colors hover:bg-[#27272A]"
            >
              Join Creator Beta
            </button>
          </div>
        </div>

        {/* Organizations B2B Callout */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5E5E0] bg-white px-6 py-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]" />
            <div className="text-[14px]">
              <strong className="text-[#111111]">
                Hosting for a University, School, Bootcamp, or Hiring Team?
              </strong>
              <span className="ml-1.5 text-[#52525B]">
                Private Better Auth Organization arenas, automated brackets, exam
                mode, and CSV exports.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenAuth}
            className="h-9 rounded-lg border border-[#E5E5E0] bg-[#F7F6F3] px-4 text-[13px] font-semibold text-[#111111] transition-colors hover:bg-[#EFECE6]"
          >
            Organizations &amp; Edu &rarr;
          </button>
        </div>
      </div>
    </section>
  );
}
