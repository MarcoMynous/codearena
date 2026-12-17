"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { MailCheck, RefreshCw } from "lucide-react";
import { authClient } from "@codearena/auth/client";
import { BrandLogo } from "@/components/landing/BrandLogo";

function MagicLinkSentContent() {
  const params = useSearchParams();
  const email = params.get("email") || "your inbox";
  const [cooldown, setCooldown] = useState(30);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  const handleResend = async () => {
    if (cooldown > 0 || !params.get("email")) return;
    setResending(true);
    try {
      await authClient.signIn.magicLink({
        email,
        callbackURL: "/onboarding",
      });
      setCooldown(30);
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="w-full max-w-[430px] rounded-2xl border border-[#E5E5E0] bg-white p-8 text-center shadow-[0_20px_40px_-16px_rgba(17,17,17,0.08)]">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] text-[#059669]">
        <MailCheck className="h-6 w-6" />
      </div>

      <h1 className="font-display text-[24px] font-bold text-[#111111]">
        Check your inbox
      </h1>
      <p className="mt-2 text-[14px] leading-relaxed text-[#52525B]">
        We sent a single-use Magic Link to{" "}
        <strong className="font-mono text-[#111111]">{email}</strong>. Click the
        link in your email to enter CodeArena.
      </p>

      <div className="mt-6 space-y-2.5">
        <button
          type="button"
          onClick={handleResend}
          disabled={cooldown > 0 || resending}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] text-[13.5px] font-semibold text-[#111111] transition-colors hover:bg-[#EFECE6] disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${resending ? "animate-spin" : ""}`} />
          {cooldown > 0 ? `Resend available in ${cooldown}s` : "Resend Magic Link"}
        </button>

        <Link
          href="/sign-in"
          className="inline-flex h-10 w-full items-center justify-center text-[13px] font-medium text-[#71717A] hover:text-[#111111]"
        >
          Use a different email
        </Link>
      </div>

      <div className="mt-6 inline-flex items-center gap-2 font-mono text-[11px] text-[#71717A]">
        <BrandLogo size={16} />
        <span>Single-use token · Valid for 10 minutes</span>
      </div>
    </div>
  );
}

export default function MagicLinkSentPage() {
  return (
    <div className="bg-drafting-grid flex min-h-screen items-center justify-center p-5">
      <Suspense fallback={<div className="font-mono text-sm">Loading...</div>}>
        <MagicLinkSentContent />
      </Suspense>
    </div>
  );
}
