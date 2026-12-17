"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Loader2, ShieldCheck } from "lucide-react";
import { authClient } from "@codearena/auth/client";
import { BrandLogo } from "@/components/landing/BrandLogo";

function SignInCard() {
  const router = useRouter();
  const params = useSearchParams();
  const isExpired = params.get("error") === "expired";

  const [email, setEmail] = useState("");
  const [hasDraft, setHasDraft] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const draft = window.localStorage.getItem("codearena_studio_draft");
      if (draft) setHasDraft(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = email.trim();
    if (!target || !target.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await authClient.signIn.magicLink({
        email: target,
        callbackURL: "/onboarding",
      });
      if (res.error) {
        if (res.error.status === 429) {
          setError("Too many requests. Please wait a minute before trying again.");
        } else {
          setError(res.error.message || "Could not send magic link.");
        }
      } else {
        router.push(`/sign-in/sent?email=${encodeURIComponent(target)}`);
      }
    } catch {
      setError("Network error while sending magic link.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[920px] overflow-hidden rounded-[18px] border border-[#E5E5E0] bg-white shadow-[0_24px_48px_-16px_rgba(17,17,17,0.12)]">
      <div className="grid grid-cols-1 md:grid-cols-[1.05fr_0.95fr]">
        {/* Left Pane — Email Entry Form */}
        <div className="p-8 sm:p-10">
          {hasDraft && (
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 font-mono text-[11px] font-semibold text-[#059669]">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              Studio draft preserved locally
            </div>
          )}

          {isExpired && (
            <div className="mb-4 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-3.5 py-2.5 text-[13px] text-[#BE123C]">
              That Magic Link has expired or was already used. Request a fresh one
              below.
            </div>
          )}

          <h1 className="font-display text-[30px] font-bold tracking-tight text-[#111111]">
            Sign in to CodeArena
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-[#52525B]">
            Enter your email address and we&apos;ll send you a one-click Magic
            Link. New accounts are created automatically.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-3.5">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-[12.5px] font-semibold text-[#111111]"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoFocus
                required
                disabled={loading}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@codearena.dev"
                className="h-11 w-full rounded-[9px] border-[1.5px] border-[#E5E5E0] bg-white px-3.5 text-[14px] text-[#111111] outline-none transition-shadow focus:border-[#F97316] focus:ring-4 focus:ring-[#F97316]/15 disabled:opacity-60"
              />
              {error && (
                <p className="mt-1.5 text-[12.5px] font-medium text-[#E11D48]">
                  {error}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[9px] bg-[#111111] text-[14px] font-semibold text-white transition-colors hover:bg-[#27272A] disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending Magic Link...
                </>
              ) : (
                <>
                  Send Magic Link
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Security Callout Box */}
          <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-[#E5E5E0] bg-[#F7F6F3] p-3.5 text-[12.5px] leading-relaxed text-[#52525B]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
            <span>
              Zero passwords stored. Powered by{" "}
              <strong className="text-[#111111]">Better Auth</strong> &amp;{" "}
              <strong className="text-[#111111]">Nodemailer</strong> with
              single-use signed tokens that expire in 10 minutes.
            </span>
          </div>

          <p className="mt-5 text-[12px] text-[#71717A]">
            By continuing, you agree to CodeArena&apos;s Terms of Service and
            Never-Pay-to-Win Fair Play Policy.
          </p>
        </div>

        {/* Right Pane — Contextual Arena Preview */}
        <div className="hidden flex-col justify-between border-l border-[#E5E5E0] bg-[#F7F6F3] p-8 md:flex">
          <div>
            <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#F97316]">
              GridPulse 1v1 Preview
            </div>
            <div className="mt-3 overflow-hidden rounded-xl border border-[#E5E5E0] bg-white">
              <div className="flex items-center justify-between border-b border-[#E5E5E0] bg-[#141416] px-3.5 py-2 font-mono text-[11px] text-[#E4E4E7]">
                <span>bot.py</span>
                <span className="text-[#10B981]">● 100ms cap</span>
              </div>
              <pre className="bg-[#141416] px-3.5 py-3 font-mono text-[11.5px] leading-relaxed text-[#E4E4E7]">
                <code>{`def decide(state):
  if state["self"]["energy"] >= 3:
    return "PULSE"
  return step_toward_orb(state)`}</code>
              </pre>
              <div className="grid grid-cols-7 gap-1 bg-[#F7F6F3] p-3">
                {Array.from({ length: 21 }).map((_, i) => {
                  const isA = [0, 1, 2, 7, 8, 14].includes(i);
                  const isB = [12, 13, 18, 19, 20].includes(i);
                  const isOrb = i === 10;
                  return (
                    <div
                      key={i}
                      className={`flex aspect-square items-center justify-center rounded-[4px] border text-[9px] ${
                        isA
                          ? "border-[#F97316]/50 bg-[#F97316]/25"
                          : isB
                            ? "border-[#2563EB]/50 bg-[#2563EB]/20"
                            : "border-[#E5E5E0] bg-white"
                      }`}
                    >
                      {isOrb && (
                        <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <ul className="mt-6 space-y-2.5 text-[13px] text-[#3F3F46]">
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
              <span>Sync your Studio bot drafts &amp; version history</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
              <span>Compete on independent Coding Duel &amp; 24/7 Bot ladders</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
              <span>Host private 1v1 friend lobbies &amp; share public profiles</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <div className="bg-drafting-grid flex min-h-screen flex-col">
      {/* Minimal 60px Header */}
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
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-semibold text-[#52525B] hover:bg-[#EFECE6] hover:text-[#111111]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Landing
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center p-5 py-10">
        <Suspense fallback={<div className="font-mono text-sm">Loading...</div>}>
          <SignInCard />
        </Suspense>
      </main>
    </div>
  );
}
