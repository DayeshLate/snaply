import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import SnaplyLogo from '../common/SnaplyLogo';

export default function LandingCtaSection() {
  return (
    <section className="w-full bg-[#FBFCFD] text-[#0F172A] py-28 md:py-36 px-6 md:px-10 border-t border-[#E6EAF0]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-[1100px] mx-auto text-center flex flex-col items-center"
      >
        <SnaplyLogo size="lg" showWordmark={false} forceLight={true} className="mb-8" />

        <h2 className="text-[clamp(2.5rem,6vw,5.2rem)] font-semibold tracking-[-0.045em] leading-[0.98] text-[#0F172A]">
          Keep every moment <span className="text-[#1D72C8]">original.</span>
        </h2>

        <p className="mt-6 text-[16px] md:text-[18px] leading-[1.6] text-[#475569] max-w-[48ch]">
          Start a private group album in seconds and invite the people who were there. Full resolution from the very first upload.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-5">
          <Link
            to="/login"
            className="group inline-flex items-center gap-2.5 rounded-full bg-[#1D72C8] hover:bg-[#155FA8] text-white px-7 py-3.5 text-[15px] font-semibold transition-colors whitespace-nowrap"
          >
            Create a free group
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
          <Link
            to="/login"
            className="text-[15px] font-medium text-[#334155] hover:text-[#0F172A] underline underline-offset-4 decoration-[#CBD5E1] hover:decoration-[#0F172A] transition-colors whitespace-nowrap"
          >
            Sign in
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
