"use client";

import React, { useState } from "react";
import { X, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { authClient } from "@codearena/auth/client";
import { BrandLogo } from "./BrandLogo";

interface MagicLinkModalProps {
  open: boolean;
  onClose: () => void;
}

export function MagicLinkModal({ open, onClose }: MagicLinkModalProps) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  if (!open) return null;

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
        setSentTo(target);
      }
    } catch {
      setError("Network error while sending magic link. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="magic-link-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setSentTo(null);
          setError(null);
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/35 p-4 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-[400px] rounded-2xl border border-[#E5E5E0] bg-white p-7 text-center shadow-2xl">
        <button
          type="button"
          onClick={() => {
            setSentTo(null);
            setError(null);
            onClose();
          }}
          aria-label="Close modal"
          className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5E0] bg-[#F7F6F3] text-[#71717A] hover:text-[#111111]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mx-auto mb-3 inline-flex">
          <BrandLogo size={28} />
        </div>

        <h3
          id="magic-link-title"
          className="font-display text-[22px] font-bold text-[#111111]"
        >
          Sign in to CodeArena
        </h3>
        <p className="mt-1.5 text-[13.5px] text-[#71717A]">
          Passwordless access via Magic Link. Your studio draft stays saved.
        </p>

        {sentTo ? (
          <div className="mt-5 space-y-3">
            <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-4 text-left text-[13px] text-[#065F46]">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-4 w-4 text-[#059669]" />
                Magic Link Dispatched
              </div>
              <p className="mt-1">
                Check your inbox at{" "}
                <strong className="font-mono">{sentTo}</strong> and click the
                single-use link (expires in 10 min).
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <a
                href="https://mail.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center justify-center rounded-lg border border-[#E5E5E0] bg-white text-[12.5px] font-semibold text-[#111111] hover:bg-[#FAF9F6]"
              >
                Open Gmail &nearr;
              </a>
              <a
                href="https://outlook.live.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center justify-center rounded-lg border border-[#E5E5E0] bg-white text-[12.5px] font-semibold text-[#111111] hover:bg-[#FAF9F6]"
              >
                Open Outlook &nearr;
              </a>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              className="h-11 w-full rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] px-3.5 text-[14px] text-[#111111] outline-none focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/20"
            />
            {error && (
              <p className="text-left text-[12.5px] font-medium text-[#E11D48]">
                {error}
              </p>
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
                  Send Magic Link
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        )}

        <p className="mt-4 font-mono text-[11.5px] text-[#71717A]">
          No password required &middot; Powered by Better Auth
        </p>
      </div>
    </div>
  );
}
