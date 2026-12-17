"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, ShieldCheck } from "lucide-react";
import { authClient } from "@codearena/auth/client";
import { BrandLogo } from "@/components/landing/BrandLogo";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = email.trim();
    if (!target) return;

    setLoading(true);
    setError(null);
    try {
      const res = await authClient.signIn.magicLink({
        email: target,
        callbackURL: "/onboarding",
      });
      if (res.error) {
        setError(res.error.message || "Could not send magic link.");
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
    <div className="bg-drafting-grid flex min-h-screen flex-col items-center justify-center p-5">
      <div className="w-full max-w-[420px] rounded-2xl border border-[#E5E5E0] bg-white p-8 shadow-[0_20px_40px_-16px_rgba(17,17,17,0.08)]">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-display text-[17px] font-bold text-[#111111]"
        >
          <BrandLogo size={24} />
          CodeArena
        </Link>

        <h1 className="mt-6 font-display text-[26px] font-bold tracking-tight text-[#111111]">
          Sign in without a password
        </h1>
        <p className="mt-1.5 text-[14px] text-[#52525B]">
          Enter your email and we will send a single-use Magic Link straight to
          your inbox.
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
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@codearena.dev"
              className="h-11 w-full rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] px-3.5 text-[14px] text-[#111111] outline-none focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/20"
            />
          </div>

          {error && (
            <p className="text-[12.5px] font-medium text-[#E11D48]">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#111111] text-[14px] font-semibold text-white transition-colors hover:bg-[#27272A] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending Magic Link...
              </>
            ) : (
              <>
                Continue with Magic Link
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 flex items-center gap-2 border-t border-[#EFECE6] pt-4 font-mono text-[11.5px] text-[#71717A]">
          <ShieldCheck className="h-4 w-4 text-[#059669]" />
          <span>Better Auth Passwordless &middot; Expires in 10 min</span>
        </div>
      </div>
    </div>
  );
}
