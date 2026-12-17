import React from "react";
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

export function LandingPageClient() {
  return (
    <div className="bg-drafting-grid min-h-screen">
      <Navbar />
      <main>
        <Hero />
        <TopBotsStrip />
        <HowItWorks />
        <CompetitiveModes />
        <CoursesPreview />
        <PricingSection />
        <FaqSection />
        <CtaBanner />
      </main>
      <Footer />
    </div>
  );
}
