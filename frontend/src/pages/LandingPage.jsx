import React from 'react';
import LandingNavbar from '../components/landing/LandingNavbar';
import LandingHero from '../components/landing/LandingHero';
import SocialProofStrip from '../components/landing/SocialProofStrip';
import FeaturesShowcase from '../components/landing/FeaturesShowcase';
import HowItWorksSection from '../components/landing/HowItWorksSection';
import CollaborationShowcase from '../components/landing/CollaborationShowcase';
import PrivacyTrustSection from '../components/landing/PrivacyTrustSection';
import LandingCtaSection from '../components/landing/LandingCtaSection';
import LandingFooter from '../components/landing/LandingFooter';

/**
 * LandingPage — Strictly locked to light theme below the dramatic studio hero,
 * alternating warm pearl (#FAF3EF) and crisp alabaster (#FBFCFD) surfaces.
 */
export default function LandingPage() {
  return (
    <div
      style={{ colorScheme: 'light' }}
      className="min-h-screen bg-[#FBFCFD] text-[#0F172A] antialiased selection:bg-[#DBEAFE] selection:text-[#0F172A]"
    >
      <LandingNavbar />

      <main className="w-full overflow-x-clip">
        <LandingHero />
        <SocialProofStrip />
        <FeaturesShowcase />
        <HowItWorksSection />
        <CollaborationShowcase />
        <PrivacyTrustSection />
        <LandingCtaSection />
      </main>

      <LandingFooter />
    </div>
  );
}
