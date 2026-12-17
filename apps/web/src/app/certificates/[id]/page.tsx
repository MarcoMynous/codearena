import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Award, ShieldCheck } from "lucide-react";
import { db, userCertificates, eq } from "@codearena/db";
import { BrandLogo } from "@/components/landing/BrandLogo";

export const dynamic = "force-dynamic";

export default async function CertificateVerificationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [cert] = await db
    .select()
    .from(userCertificates)
    .where(eq(userCertificates.id, id))
    .limit(1);

  if (!cert) {
    notFound();
  }

  const formattedDate = cert.issuedAt.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="bg-drafting-grid min-h-screen px-5 py-10 text-[#111111]">
      <div className="mx-auto max-w-[820px]">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 font-mono text-[12px] font-semibold text-[#52525B] hover:text-[#111111]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            CodeArena Courses
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 font-mono text-[11px] font-bold text-[#059669]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Verified On-Platform Credential
          </span>
        </div>

        {/* Certificate Frame (Editorial Stone + Signal Orange) */}
        <article className="relative overflow-hidden rounded-3xl border-2 border-[#111111] bg-white p-8 shadow-xl sm:p-12">
          <div className="flex items-center justify-between border-b border-[#E5E5E0] pb-6">
            <div className="inline-flex items-center gap-2.5 font-display text-[20px] font-bold">
              <BrandLogo size={26} />
              CodeArena
            </div>
            <span className="font-mono text-[12px] font-bold text-[#F97316]">
              CERT ID: {cert.id}
            </span>
          </div>

          <div className="py-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#FED7AA] bg-[#FFF7ED]">
              <Award className="h-7 w-7 text-[#F97316]" />
            </div>

            <div className="mt-4 font-mono text-[11.5px] font-bold uppercase tracking-widest text-[#71717A]">
              Certificate of Algorithmic Completion
            </div>

            <h1 className="mt-3 font-display text-[36px] font-bold tracking-tight text-[#111111] sm:text-[42px]">
              @{cert.handle}
            </h1>

            <p className="mx-auto mt-3 max-w-[540px] text-[15px] text-[#3F3F46]">
              Has deterministically passed all sandboxed autonomous bot missions
              and capstone challenges for:
            </p>

            <div className="mt-5 inline-block rounded-2xl border border-[#E5E5E0] bg-[#FAF9F6] px-6 py-3 font-display text-[22px] font-bold text-[#111111]">
              {cert.trackTitle}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E5E0] pt-6 font-mono text-[12px] text-[#52525B]">
            <div>
              <div className="text-[10px] uppercase text-[#71717A]">
                Issued Date
              </div>
              <strong className="text-[#111111]">{formattedDate}</strong>
            </div>
            <div>
              <div className="text-[10px] uppercase text-[#71717A]">
                Competitor Profile
              </div>
              <Link
                href={`/u/${cert.handle}`}
                className="font-bold text-[#2563EB] hover:underline"
              >
                /u/{cert.handle}
              </Link>
            </div>
            <div className="text-right">
              <div className="text-[10px] uppercase text-[#71717A]">
                Verification
              </div>
              <strong className="text-[#059669]">Neon Authoritative Record</strong>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
