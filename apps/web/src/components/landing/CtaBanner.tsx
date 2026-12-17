"use client";

import React from "react";
import { ArrowRight } from "lucide-react";

interface CtaBannerProps {
  onOpenAuth: () => void;
}

export function CtaBanner({ onOpenAuth }: CtaBannerProps) {
  return (
    <section className="py-8">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-[#111111] px-8 py-10 text-white">
          <div className="max-w-[560px]">
            <h2 className="font-display text-[28px] font-bold tracking-tight sm:text-[32px]">
              Ready to deploy your first autonomous bot?
            </h2>
            <p className="mt-2 text-[15px] text-[#A1A1AA]">
              Open the Studio, write 10 lines of Python or JavaScript, and watch
              your bot claim the GridPulse arena in seconds.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAuth}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#F97316] px-6 text-[14px] font-semibold text-white transition-colors hover:bg-[#EA580C]"
          >
            Launch Studio Free
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
