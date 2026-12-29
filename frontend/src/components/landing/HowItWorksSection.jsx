import React, { useState } from 'react';
import { motion } from 'motion/react';
import { STUDIO_IMAGES, HERO_PHOTOS } from './landingData';

export default function HowItWorksSection() {
  const [splitPos, setSplitPos] = useState(52);

  return (
    <section
      id="quality"
      className="w-full scroll-mt-16 bg-[#FAF3EF] text-[#0F172A] border-t border-[#E6DDD7]"
    >
      <div className="w-full grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Monumental Original_ typography & interactive compression compare */}
        <div className="lg:col-span-6 px-6 py-16 md:px-12 lg:pl-[max(3.5rem,calc((100vw-1400px)/2+2.5rem))] lg:pr-16 lg:py-24 flex flex-col justify-between gap-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <h2 className="text-[clamp(2.4rem,4.5vw,4.25rem)] font-semibold tracking-[-0.045em] leading-[0.95] text-[#0F172A]">
              Original<span className="text-[#1D72C8]">_</span>
            </h2>

            <div className="mt-10 md:mt-14 flex items-baseline gap-4 flex-wrap">
              <span className="text-[clamp(4rem,8vw,6.75rem)] font-semibold tracking-[-0.055em] leading-[0.88] text-[#0F172A]">
                6K<span className="text-[#1D72C8]">+</span>
              </span>
              <span className="font-mono text-[12px] uppercase tracking-[0.14em] text-[#64748B]">
                6000 × 4000 px · 14.2 MB
              </span>
            </div>

            <p className="mt-7 text-[16px] md:text-[17px] leading-[1.6] text-[#475569] max-w-[46ch]">
              Messaging apps strip detail down to a soft 240 KB preview. Snaply stores every uploaded photo at native sensor resolution so your group can zoom in, share, and print years later.
            </p>
          </motion.div>

          {/* Compact interactive Original vs. Compressed slider */}
          <div className="w-full max-w-xl">
            <div className="flex items-center justify-between text-[12px] font-mono uppercase tracking-[0.12em] text-[#64748B] mb-2.5">
              <span>Snaply Original · 14.2 MB</span>
              <span>Chat App · 240 KB</span>
            </div>

            <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-[#0F172A] shadow-[0_18px_45px_-18px_rgba(15,23,42,0.28)] select-none">
              {/* Compressed simulated side (right/under) */}
              <img
                src={HERO_PHOTOS.main.url}
                alt="Compressed photo comparison preview"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover blur-[2.2px] saturate-[0.72] contrast-[0.9] scale-[1.01]"
              />

              {/* Full-resolution crisp side (left/clipped) */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
              >
                <img
                  src={HERO_PHOTOS.main.url}
                  alt="Full-resolution Snaply original preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Clean divider handle */}
              <div
                className="absolute inset-y-0 w-px bg-white/95 pointer-events-none"
                style={{ left: `${splitPos}%` }}
              >
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-white text-[#0F172A] shadow-lg flex items-center justify-center text-[12px] font-mono font-semibold">
                  ⇄
                </div>
              </div>

              <input
                type="range"
                min={10}
                max={90}
                value={splitPos}
                onChange={(e) => setSplitPos(Number(e.target.value))}
                aria-label="Compare Snaply full-resolution original with compressed chat app photo"
                className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
              />
            </div>
          </div>
        </div>

        {/* Right: Dramatic floating camera + fanned glossy prints */}
        <div className="lg:col-span-6 relative aspect-[3/4] lg:aspect-auto lg:min-h-[760px] bg-[#0B121B] overflow-hidden">
          <img
            src={STUDIO_IMAGES.floatingPrints}
            alt="White camera floating above fanned glossy full-resolution photo prints over dark stone"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B121B]/60 via-transparent to-transparent pointer-events-none" />
          <div className="absolute left-6 bottom-6 md:left-10 md:bottom-10 font-mono text-[12px] uppercase tracking-[0.14em] text-white/85">
            Print-ready archival exports
          </div>
        </div>
      </div>
    </section>
  );
}
