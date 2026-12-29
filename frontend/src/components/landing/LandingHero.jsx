import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { STUDIO_IMAGES } from './landingData';

export default function LandingHero() {
  return (
    <section
      id="top"
      className="relative w-full h-[100svh] min-h-[640px] max-h-[960px] bg-[#010D18] text-white overflow-hidden"
    >
      {/* Full-bleed sunlit camera studio hero */}
      <img
        src={STUDIO_IMAGES.heroCamera}
        alt="Minimalist pearl-white rangefinder camera resting on sunlit sculpted sandstone"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-[50%_70%] select-none"
      />

      {/* Measured dark edge scrims preserving warm center glow & strong text contrast */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#010D18]/80 via-[#010D18]/12 to-[#010D18]/88 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#010D18]/45 via-transparent to-[#010D18]/48 pointer-events-none" />

      <div className="relative z-10 h-full max-w-[1400px] mx-auto px-6 md:px-10 pt-20 md:pt-22 pb-9 md:pb-12 flex flex-col justify-between">
        {/* Monumental upper-left editorial wordmark */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="pt-0 md:pt-1"
        >
          <h1 className="font-semibold tracking-[-0.055em] leading-[0.88] text-white text-[clamp(3.9rem,10.2vw,8.75rem)] select-none">
            Snaply
          </h1>
        </motion.div>

        {/* Bottom split metadata & display statement */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="md:col-span-5 flex flex-wrap md:flex-col gap-x-6 gap-y-1 text-[13px] md:text-[14px] font-medium tracking-[-0.01em] text-white/80"
          >
            <span>Private Shared Albums</span>
            <span>Original Full Resolution</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="md:col-span-7 md:pl-10 lg:pl-16 flex flex-col items-start gap-6"
          >
            <p className="text-[clamp(1.35rem,2.45vw,2.1rem)] font-medium leading-[1.2] tracking-[-0.025em] text-white max-w-[30ch]">
              A private photo library built for groups who want full-resolution memories and zero compression.
            </p>

            <div className="flex flex-wrap items-center gap-5">
              <Link
                to="/login"
                className="group inline-flex items-center gap-2.5 rounded-full bg-white text-[#0F172A] px-6 py-3 text-[14px] font-semibold hover:bg-[#F1F5F9] transition-colors whitespace-nowrap"
              >
                Create a free group
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/login"
                className="text-[14px] font-medium text-white/90 hover:text-white underline underline-offset-4 decoration-white/40 hover:decoration-white transition-colors whitespace-nowrap"
              >
                Sign in
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
