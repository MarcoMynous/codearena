"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Loader2, XCircle } from "lucide-react";
import { BrandLogo } from "@/components/landing/BrandLogo";

interface OnboardingWizardProps {
  email: string;
  initialHandle?: string;
}

const ACCENTS = [
  { id: "orange", label: "Orange", bg: "#F97316" },
  { id: "cobalt", label: "Cobalt", bg: "#2563EB" },
  { id: "emerald", label: "Emerald", bg: "#059669" },
  { id: "ink", label: "Ink", bg: "#111111" },
  { id: "amber", label: "Amber", bg: "#D97706" },
] as const;

const LANGUAGES = [
  { id: "python", label: "Python 3.12", desc: "Clean syntax, ideal for rapid algorithms & bots" },
  { id: "javascript", label: "JavaScript", desc: "Fast Node VM runtime with zero build step" },
  { id: "typescript", label: "TypeScript", desc: "Strongly typed GridPulse state & action contracts" },
] as const;

const SKILLS = [
  { id: "beginner", label: "Beginner", desc: "Defaults sparring AI to Tier 1 Wanderer" },
  { id: "intermediate", label: "Intermediate", desc: "Defaults sparring AI to Tier 2 Greedy Collector" },
  { id: "advanced", label: "Veteran", desc: "Defaults sparring AI to Tier 3 Tactical Hunter" },
] as const;

const GOALS = [
  {
    id: "compete",
    label: "Compete in 1v1 / 3v3 & climb the ELO ladder",
    desc: "Battle in Coding Duels and GridPulse arenas",
    cta: "Enter Dashboard",
  },
  {
    id: "learn",
    label: "Learn algorithms & AI through guided tracks",
    desc: "Master BFS, A*, DP, and strategy in Studio",
    cta: "Start Track 1",
  },
  {
    id: "organization",
    label: "Run a school, bootcamp, or hiring league",
    desc: "Set up a Better Auth Organization workspace",
    cta: "Continue to Workspace",
  },
] as const;

export function OnboardingWizard({
  email,
  initialHandle = "",
}: OnboardingWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [handle, setHandle] = useState(initialHandle);
  const [handleState, setHandleState] = useState<"idle" | "checking" | "available" | "taken">("idle");
  const [avatarAccent, setAvatarAccent] = useState<"orange" | "cobalt" | "emerald" | "ink" | "amber">("orange");
  const [primaryLanguage, setPrimaryLanguage] = useState<"python" | "javascript" | "typescript">("python");
  const [skillTier, setSkillTier] = useState<"beginner" | "intermediate" | "advanced">("intermediate");
  const [primaryGoal, setPrimaryGoal] = useState<"compete" | "learn" | "organization">("compete");
  const [firstBotName, setFirstBotName] = useState("AlphaPulse v1");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const clean = handle.trim().toLowerCase();
    if (!/^[a-z0-9_]{3,20}$/.test(clean)) {
      setHandleState("idle");
      return;
    }
    setHandleState("checking");
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/users/check-handle?handle=${encodeURIComponent(clean)}`);
        const data = (await res.json()) as { available?: boolean };
        setHandleState(data.available ? "available" : "taken");
      } catch {
        setHandleState("idle");
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [handle]);

  const submitOnboarding = async (overrideDefaults = false) => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          handle,
          avatarAccent,
          primaryLanguage,
          skillTier: overrideDefaults ? "intermediate" : skillTier,
          primaryGoal: overrideDefaults ? "compete" : primaryGoal,
          firstBotName: overrideDefaults ? "AlphaPulse v1" : firstBotName,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not complete onboarding.");
        if (res.status === 409) setStep(1);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while saving profile.");
    } finally {
      setSubmitting(false);
    }
  };

  const selectedAccentHex =
    ACCENTS.find((a) => a.id === avatarAccent)?.bg ?? "#F97316";
  const currentGoal = GOALS.find((g) => g.id === primaryGoal) ?? GOALS[0];

  return (
    <div className="bg-drafting-grid flex min-h-screen items-center justify-center p-5">
      <div className="w-full max-w-[560px] rounded-2xl border border-[#E5E5E0] bg-white p-8 shadow-[0_20px_40px_-16px_rgba(17,17,17,0.08)]">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 font-display text-[17px] font-bold">
            <BrandLogo size={22} />
            CodeArena
          </div>
          <span className="font-mono text-[11.5px] font-semibold text-[#71717A]">
            STEP {step} OF 3
          </span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={`h-1.5 rounded-full transition-colors ${
                n <= step ? "bg-[#F97316]" : "bg-[#EFECE6]"
              }`}
            />
          ))}
        </div>

        {step === 1 && (
          <div className="mt-7">
            <h1 className="font-display text-[26px] font-bold text-[#111111]">
              Claim your Arena handle
            </h1>
            <p className="mt-1.5 text-[14px] text-[#52525B]">
              Signed in as{" "}
              <strong className="font-mono text-[#111111]">{email}</strong>.
              Your handle appears on leaderboards and replays.
            </p>

            {/* Monogram Preview + Handle Input */}
            <div className="mt-6 flex items-center gap-4">
              <div
                style={{ backgroundColor: selectedAccentHex }}
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-display text-[22px] font-bold text-white shadow-sm"
              >
                {(handle.trim()[0] || "A").toUpperCase()}
              </div>
              <div className="flex-1">
                <label
                  htmlFor="handle"
                  className="mb-1 block text-[12.5px] font-semibold text-[#111111]"
                >
                  Arena Handle (required)
                </label>
                <div className="flex items-center rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] px-3.5 focus-within:border-[#F97316] focus-within:ring-2 focus-within:ring-[#F97316]/20">
                  <span className="font-mono text-[14px] text-[#71717A]">@</span>
                  <input
                    id="handle"
                    type="text"
                    value={handle}
                    onChange={(e) =>
                      setHandle(e.target.value.replace(/[^a-zA-Z0-9_]/g, ""))
                    }
                    placeholder="alex_dev"
                    maxLength={20}
                    className="h-11 w-full bg-transparent pl-1 font-mono text-[14px] text-[#111111] outline-none"
                  />
                  {handleState === "checking" && (
                    <Loader2 className="h-4 w-4 animate-spin text-[#71717A]" />
                  )}
                  {handleState === "available" && (
                    <CheckCircle2 className="h-4 w-4 text-[#059669]" />
                  )}
                  {handleState === "taken" && (
                    <XCircle className="h-4 w-4 text-[#E11D48]" />
                  )}
                </div>
              </div>
            </div>

            <div className="mt-2 font-mono text-[11.5px]">
              {handleState === "available" && (
                <span className="text-[#059669]">@{handle.toLowerCase()} is available</span>
              )}
              {handleState === "taken" && (
                <span className="text-[#E11D48]">@{handle.toLowerCase()} is already taken</span>
              )}
              {(handleState === "idle" || handleState === "checking") && (
                <span className="text-[#71717A]">
                  3–20 characters · letters, numbers, and underscores
                </span>
              )}
            </div>

            {/* 5 Monogram Accents */}
            <div className="mt-5">
              <div className="mb-2 font-mono text-[11px] font-bold uppercase text-[#71717A]">
                Badge Accent (optional)
              </div>
              <div className="flex items-center gap-2.5">
                {ACCENTS.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => setAvatarAccent(acc.id)}
                    aria-label={`Select ${acc.label} badge accent`}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-transform ${
                      avatarAccent === acc.id
                        ? "scale-110 border-[#111111]"
                        : "border-transparent"
                    }`}
                    style={{ backgroundColor: acc.bg }}
                  >
                    {avatarAccent === acc.id && (
                      <Check className="h-4 w-4 text-white" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="mt-7">
            <h1 className="font-display text-[26px] font-bold text-[#111111]">
              Primary language &amp; experience
            </h1>
            <p className="mt-1.5 text-[14px] text-[#52525B]">
              Pre-selects your Studio starter templates and default sparring AI.
            </p>

            <div className="mt-5 space-y-2">
              <div className="font-mono text-[11px] font-bold uppercase text-[#71717A]">
                Primary Language (required)
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => setPrimaryLanguage(lang.id)}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      primaryLanguage === lang.id
                        ? "border-[#F97316] bg-[#FFF7ED]"
                        : "border-[#E5E5E0] bg-[#FAF9F6] hover:bg-white"
                    }`}
                  >
                    <div className="font-display text-[14px] font-bold text-[#111111]">
                      {lang.label}
                    </div>
                    <div className="mt-0.5 text-[11.5px] text-[#52525B]">
                      {lang.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold uppercase text-[#71717A]">
                  Bot Experience (optional)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSkillTier("intermediate");
                    setStep(3);
                  }}
                  className="font-mono text-[11.5px] font-semibold text-[#2563EB] hover:underline"
                >
                  Skip skill &rarr;
                </button>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {SKILLS.map((sk) => (
                  <button
                    key={sk.id}
                    type="button"
                    onClick={() => setSkillTier(sk.id)}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      skillTier === sk.id
                        ? "border-[#111111] bg-[#EFECE6]"
                        : "border-[#E5E5E0] bg-[#FAF9F6] hover:bg-white"
                    }`}
                  >
                    <div className="font-display text-[14px] font-bold text-[#111111]">
                      {sk.label}
                    </div>
                    <div className="mt-0.5 text-[11.5px] text-[#52525B]">
                      {sk.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="mt-7">
            <div className="flex items-center justify-between gap-2">
              <h1 className="font-display text-[26px] font-bold text-[#111111]">
                Goal &amp; first bot
              </h1>
              <button
                type="button"
                disabled={submitting}
                onClick={() => submitOnboarding(true)}
                className="font-mono text-[11.5px] font-semibold text-[#71717A] hover:text-[#111111]"
              >
                Skip &amp; use defaults
              </button>
            </div>
            <p className="mt-1 text-[14px] text-[#52525B]">
              We&apos;ll provision your starter GridPulse bot and independent
              1,200 ELO rating pools.
            </p>

            <div className="mt-5 space-y-2">
              {GOALS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setPrimaryGoal(g.id)}
                  className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left transition-colors ${
                    primaryGoal === g.id
                      ? "border-[#F97316] bg-[#FFF7ED]"
                      : "border-[#E5E5E0] bg-[#FAF9F6] hover:bg-white"
                  }`}
                >
                  <div>
                    <div className="font-display text-[14.5px] font-bold text-[#111111]">
                      {g.label}
                    </div>
                    <div className="text-[12.5px] text-[#52525B]">{g.desc}</div>
                  </div>
                  {primaryGoal === g.id && (
                    <Check className="h-4 w-4 shrink-0 text-[#F97316]" />
                  )}
                </button>
              ))}
            </div>

            <div className="mt-5">
              <label
                htmlFor="botName"
                className="mb-1.5 block text-[12.5px] font-semibold text-[#111111]"
              >
                First GridPulse Bot Name
              </label>
              <input
                id="botName"
                type="text"
                value={firstBotName}
                onChange={(e) => setFirstBotName(e.target.value)}
                maxLength={32}
                placeholder="AlphaPulse v1"
                className="h-11 w-full rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] px-3.5 font-mono text-[14px] text-[#111111] outline-none focus:border-[#F97316]"
              />
            </div>
          </div>
        )}

        {error && (
          <p className="mt-4 text-[13px] font-medium text-[#E11D48]">{error}</p>
        )}

        <div className="mt-8 flex items-center justify-between border-t border-[#EFECE6] pt-5">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E5E5E0] bg-white px-4 text-[13.5px] font-semibold text-[#111111] hover:bg-[#FAF9F6]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              type="button"
              disabled={
                step === 1 &&
                (handle.trim().length < 3 || handleState === "taken")
              }
              onClick={() => setStep((s) => (s === 1 ? 2 : 3))}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#111111] px-5 text-[13.5px] font-semibold text-white hover:bg-[#27272A] disabled:opacity-50"
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={() => submitOnboarding(false)}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#F97316] px-6 text-[13.5px] font-semibold text-white hover:bg-[#EA580C] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Setting up HQ...
                </>
              ) : (
                <>
                  {currentGoal.cta}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
