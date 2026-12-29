import React, { useState, useRef } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValueEvent,
} from 'motion/react';
import { Search, MessageCircle } from 'lucide-react';
import { FEATURE_ROWS } from './landingData';

export default function FeaturesShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRef = useRef(null);
  const count = FEATURE_ROWS.length;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (typeof window === 'undefined' || window.innerWidth < 1024) return;
    const clamped = Math.min(0.9999, Math.max(0, latest));
    const nextIndex = Math.floor(clamped * count);
    setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
  });

  const handleSelectStep = (index) => {
    setActiveIndex(index);
    if (
      typeof window !== 'undefined' &&
      window.innerWidth >= 1024 &&
      sectionRef.current
    ) {
      const rect = sectionRef.current.getBoundingClientRect();
      const sectionTop = window.scrollY + rect.top;
      const scrollable = Math.max(
        0,
        sectionRef.current.offsetHeight - window.innerHeight
      );
      if (scrollable > 0) {
        const targetY = sectionTop + ((index + 0.18) / count) * scrollable;
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    }
  };

  const active = FEATURE_ROWS[activeIndex];

  return (
    <section
      ref={sectionRef}
      id="features"
      className="relative w-full scroll-mt-16 bg-[#FBFCFD] text-[#0F172A] border-t border-[#E6EAF0] overflow-x-clip lg:h-[260vh]"
    >
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 lg:sticky lg:top-0 lg:h-screen">
        {/* Left: Full-bleed cross-fading feature photography */}
        <div className="lg:col-span-6 relative aspect-[4/3] lg:aspect-auto lg:h-full bg-[#0F172A] overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              <img
                src={active.image}
                alt={active.alt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/65 via-transparent to-transparent pointer-events-none" />

              {active.overlayType === 'search' && (
                <div className="absolute inset-x-6 bottom-6 md:inset-x-10 md:bottom-10 max-w-md bg-white/95 backdrop-blur-md rounded-2xl px-4 py-3 shadow-xl border border-white/60">
                  <div className="flex items-center gap-2.5 text-[#0F172A]">
                    <Search className="w-4 h-4 text-[#1D72C8] shrink-0" />
                    <span className="text-[14px] font-medium">
                      “morning ridge fog”
                    </span>
                    <span className="ml-auto font-mono text-[11px] text-[#64748B]">
                      3 matches
                    </span>
                  </div>
                </div>
              )}

              {active.overlayType === 'chat' && (
                <div className="absolute inset-x-6 bottom-6 md:inset-x-10 md:bottom-10 max-w-sm bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-white/60 flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-[#1D72C8] text-[12px] font-semibold">
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Sierra Weekend</span>
                  </div>
                  <p className="text-[14px] text-[#0F172A] leading-snug">
                    “This blue-hour frame is the one we should print for the hallway.”
                  </p>
                  <span className="text-[12px] text-[#64748B]">Marcus · 2 min ago</span>
                </div>
              )}

              {!active.overlayType && (
                <div className="absolute left-6 bottom-6 md:left-10 md:bottom-10">
                  <span className="font-mono text-[12px] uppercase tracking-[0.14em] text-white/90">
                    {active.detail}
                  </span>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right: Sticky numbered editorial rows driven by scroll & click */}
        <div className="lg:col-span-6 px-6 py-16 md:px-12 lg:pl-16 lg:pr-[max(3.5rem,calc((100vw-1400px)/2+2.5rem))] lg:pt-24 lg:pb-12 flex flex-col justify-center">
          <div className="mb-8 md:mb-12 flex items-end justify-between gap-4">
            <h2 className="text-[clamp(2.25rem,4vw,3.75rem)] font-semibold tracking-[-0.04em] leading-[0.98] text-[#0F172A]">
              Features<span className="text-[#1D72C8]">_</span>
            </h2>
            <span className="font-mono text-[13px] font-medium text-[#64748B] pb-1">
              0{activeIndex + 1} / 0{count}
            </span>
          </div>

          <div className="divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0]">
            {FEATURE_ROWS.map((row, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => handleSelectStep(index)}
                  className="w-full text-left py-5 md:py-6 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D72C8] rounded-sm transition-colors"
                  aria-expanded={isActive}
                >
                  <div className="flex items-baseline gap-5 md:gap-7">
                    <span
                      className={`font-mono text-[14px] md:text-[15px] font-medium shrink-0 transition-colors duration-200 ${
                        isActive ? 'text-[#1D72C8]' : 'text-[#94A3B8] group-hover:text-[#475569]'
                      }`}
                    >
                      {row.num}
                    </span>

                    <div className="flex-1 min-w-0">
                      <h3
                        className={`text-[20px] md:text-[24px] font-medium tracking-[-0.025em] transition-colors duration-200 ${
                          isActive ? 'text-[#0F172A]' : 'text-[#475569] group-hover:text-[#0F172A]'
                        }`}
                      >
                        {row.title}
                      </h3>

                      <AnimatePresence initial={false}>
                        {isActive && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                          >
                            <p className="pt-3 text-[15px] leading-[1.6] text-[#475569] max-w-[46ch]">
                              {row.description}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Subtle scroll progress track */}
          <div className="hidden lg:block mt-8 w-full h-[2px] bg-[#E2E8F0] rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-[#1D72C8] origin-left"
              style={{ scaleX: scrollYProgress }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
