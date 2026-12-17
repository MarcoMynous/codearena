"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ExternalLink, Mail, RefreshCw } from "lucide-react";
import { authClient } from "@codearena/auth/client";
import { BrandLogo } from "@/components/landing/BrandLogo";

function MagicLinkSentContent() {
  const router = useRouter();
  const params = useSearchParams();
  const email = params.get("email");
  const [cooldown, setCooldown] = useState(30);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!email) {
      router.replace("/sign-in");
    }
  }, [email, router]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  if (!email) return null;

  const handleResend = async () => {
    if (cooldown > 0) return;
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
    <div className="w-full max-w-[470px] rounded-[18px] border border-[#E5E5E0] bg-white p-8 text-center shadow-[0_24px_48px_-16px_rgba(17,17,17,0.12)]">
      {/* Animated Mail Icon Badge */}
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#FED7AA] bg-[#FFF7ED] text-[#F97316] ring-4 ring-[#FED7AA]/40">
        <Mail className="h-7 w-7" />
      </div>

      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 font-mono text-[11px] font-semibold uppercase text-[#059669]">
        ✓ Magic Link Dispatched
      </span>

      <h1 className="mt-4 font-display text-[28px] font-bold tracking-tight text-[#111111]">
        Check your inbox
      </h1>
      <p className="mt-2 text-[14px] text-[#52525B]">
        We sent a one-click sign-in link via Nodemailer to
      </p>
      <div className="mt-2 inline-block rounded-lg border border-[#E5E5E0] bg-[#F5F5F4] px-3.5 py-1.5 font-mono text-[13px] font-semibold text-[#111111]">
        {email}
      </div>

      {/* Quick Inbox Shortcuts */}
      <div className="mt-6 grid grid-cols-2 gap-2.5">
        <a
          href="https://mail.google.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#E5E5E0] bg-white text-[13px] font-semibold text-[#111111] transition-colors hover:bg-[#FAF9F6]"
        >
          Open Gmail
          <ExternalLink className="h-3.5 w-3.5 text-[#71717A]" />
        </a>
        <a
          href="https://outlook.live.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#E5E5E0] bg-white text-[13px] font-semibold text-[#111111] transition-colors hover:bg-[#FAF9F6]"
        >
          Open Outlook
          <ExternalLink className="h-3.5 w-3.5 text-[#71717A]" />
        </a>
      </div>

      {/* Telemetry / Expectation Box */}
      <div className="mt-5 space-y-2 rounded-xl border border-[#E5E5E0] bg-[#F7F6F3] p-4 text-left text-[12.5px]">
        <div className="flex justify-between">
          <span className="text-[#71717A]">Link expires in</span>
          <strong className="font-mono text-[#111111]">10:00 min</strong>
        </div>
        <div className="flex justify-between">
          <span className="text-[#71717A]">Destination after click</span>
          <strong className="font-mono text-[#111111]">/onboarding &rarr; /dashboard</strong>
        </div>
        <div className="flex justify-between">
          <span className="text-[#71717A]">Studio draft status</span>
          <strong className="font-mono text-[#059669]">Synced on login</strong>
        </div>
      </div>

      {/* Resend Cooldown Row */}
      <div className="mt-5">
        <button
          type="button"
          onClick={handleResend}
          disabled={cooldown > 0 || resending}
          className={`inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl text-[13.5px] font-semibold transition-colors ${
            cooldown > 0
              ? "border border-[#E5E5E0] bg-[#FAF9F6] text-[#71717A]"
              : "bg-[#F97316] text-white hover:bg-[#EA580C]"
          }`}
        >
          <RefreshCw className={`h-4 w-4 ${resending ? "animate-spin" : ""}`} />
          {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend Magic Link"}
        </button>
      </div>

      <Link
        href="/sign-in"
        className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#71717A] hover:text-[#111111]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Use a different email address
      </Link>
    </div>
  );
}

export default function MagicLinkSentPage() {
  return (
    <div className="bg-drafting-grid flex min-h-screen flex-col">
      <header className="border-b border-[#E5E5E0] bg-[#F7F6F3]/90 backdrop-blur-md">
        <div className="mx-auto flex h-[60px] max-w-[1100px] items-center justify-between px-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-display text-[17px] font-bold text-[#111111]"
          >
            <BrandLogo size={24} />
            CodeArena
          </Link>
          <Link
            href="/sign-in"
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-semibold text-[#52525B] hover:bg-[#EFECE6] hover:text-[#111111]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Sign in
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center p-5 py-10">
        <Suspense fallback={<div className="font-mono text-sm">Loading...</div>}>
          <MagicLinkSentContent />
        </Suspense>
      </main>
    </div>
  );
}
