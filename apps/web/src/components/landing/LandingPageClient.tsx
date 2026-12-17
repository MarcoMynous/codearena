"use client";

import React, { useState } from "react";
import { Navbar } from "./Navbar";
import { Hero } from "./Hero";
import { TopBotsStrip } from "./TopBotsStrip";
import { HowItWorks } from "./HowItWorks";
import { CompetitiveModes } from "./CompetitiveModes";
import { CoursesPreview } from "./CoursesPreview";
import { PricingSection } from "./PricingSection";
import { FaqSection } from "./FaqSection";
import { CtaBanner } from "./CtaBanner";
import { Footer } from "./Footer";
import { MagicLinkModal } from "./MagicLinkModal";

export function LandingPageClient() {
  const [authOpen, setAuthOpen] = useState(false);

  return (
    <div className="bg-drafting-grid min-h-screen">
      <Navbar onOpenAuth={() => setAuthOpen(true)} />
      <main>
        <Hero onOpenAuth={() => setAuthOpen(true)} />
        <TopBotsStrip onOpenAuth={() => setAuthOpen(true)} />
        <HowItWorks />
        <CompetitiveModes />
        <CoursesPreview />
        <PricingSection onOpenAuth={() => setAuthOpen(true)} />
        <FaqSection />
        <CtaBanner onOpenAuth={() => setAuthOpen(true)} />
      </main>
      <Footer onOpenAuth={() => setAuthOpen(true)} />
      <MagicLinkModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
}
