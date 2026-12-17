import React from "react";
import Link from "next/link";
import { ArrowLeft, Building2, ShieldCheck } from "lucide-react";
import { PricingSection } from "@/components/landing/PricingSection";

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#F7F6F3] text-[#111111]">
      <header className="sticky top-0 z-30 border-b border-[#E5E5E0] bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-5 sm:px-7">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-[12px] font-semibold text-[#52525B] hover:text-[#111111]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            CodeArena
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="font-mono text-[12px] font-semibold text-[#52525B] hover:text-[#111111]"
            >
              Dashboard
            </Link>
            <Link
              href="/sign-in"
              className="inline-flex h-8 items-center rounded-lg bg-[#111111] px-3.5 text-[12.5px] font-semibold text-white hover:bg-[#27272A]"
            >
              Sign In
            </Link>
          </div>
        </div>
      </header>

      <main className="pb-16">
        <PricingSection />

        {/* Organizations & Campus Leagues Section */}
        <section className="mx-auto mt-4 max-w-[1200px] px-5 sm:px-7">
          <div className="grid grid-cols-1 gap-5 rounded-2xl border border-[#E5E5E0] bg-white p-7 md:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-[#2563EB]">
                <Building2 className="h-4 w-4" />
                CodeArena Organizations
              </span>
              <h2 className="mt-2 font-display text-[24px] font-bold">
                Host University, Bootcamp &amp; Company Competitions.
              </h2>
              <p className="mt-1.5 text-[14px] text-[#3F3F46]">
                Dedicated organization workspaces, private arenas, student or
                candidate invitations, automated grading, institutional
                leaderboards, and CSV exports.
              </p>
            </div>
            <div className="flex flex-col justify-between rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] p-5">
              <div className="flex items-start gap-2.5 text-[13px] text-[#3F3F46]">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#059669]" />
                <span>
                  <strong>Never-Pay-to-Win Guarantee:</strong> Free, Pro,
                  Creator, and Organization competitors always compete under
                  identical official match time limits and 100ms bot tick caps.
                </span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link
                  href="/sign-in"
                  className="inline-flex h-10 items-center rounded-xl bg-[#111111] px-4 text-[13px] font-semibold text-white hover:bg-[#27272A]"
                >
                  Create Free Account
                </Link>
                <Link
                  href="/arena/rules"
                  className="inline-flex h-10 items-center rounded-xl border border-[#E5E5E0] bg-white px-4 text-[13px] font-semibold text-[#111111] hover:bg-[#EFECE6]"
                >
                  Read Fair Play Rules
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
