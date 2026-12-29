import React, { useState, useRef } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValueEvent,
} from 'motion/react';
import { POCKET_STEPS } from './landingData';

export default function PrivacyTrustSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRef = useRef(null);
  const count = POCKET_STEPS.length;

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

  const current = POCKET_STEPS[activeIndex];

  return (
    <section
      ref={sectionRef}
      id="app"
      className="relative w-full scroll-mt-16 bg-[#FAF3EF] text-[#0F172A] border-t border-[#E6DDD7] overflow-x-clip lg:h-[420vh]"
    >
      <div className="lg:sticky lg:top-0 lg:h-screen flex items-center py-24 lg:pt-20 lg:pb-10 px-6 md:px-10">
        <div className="w-full max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-10 items-center">
          {/* Left: Bold Snaply cobalt display statement + smooth step copy */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <h2 className="text-[clamp(2.35rem,4.4vw,3.9rem)] font-semibold tracking-[-0.04em] leading-[1.02] text-[#1D72C8]">
              Your entire library in your pocket
            </h2>

            <p className="text-[16px] md:text-[17px] leading-[1.6] text-[#475569] max-w-[42ch]">
              Snaply keeps albums, natural-language search, private group chats, and invite keys inside one uncluttered workspace designed for phones and desktops alike.
            </p>

            <div className="pt-6 mt-2 border-t border-[#DFD5CE] min-h-[144px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.num}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-[#1D72C8]">
                    {current.num} · {current.label}
                  </span>
                  <h3 className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-[#0F172A]">
                    {current.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-[1.6] text-[#475569] max-w-[44ch]">
                    {current.description}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Subtle scroll progress hairline on desktop */}
            <div className="hidden lg:block w-full max-w-xs h-[2px] bg-[#DFD5CE] rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-[#1D72C8] origin-left"
                style={{ scaleX: scrollYProgress }}
              />
            </div>
          </div>

          {/* Center: Minimal sleek phone bezel showcasing stacked gradient Snaply cards */}
          <div className="lg:col-span-4 flex justify-center">
            <div className="relative w-[290px] sm:w-[310px] h-[560px] lg:h-[580px] rounded-[46px] bg-[#0F172A] p-[11px] shadow-[0_34px_80px_-24px_rgba(15,23,42,0.4)]">
              <div className="relative w-full h-full rounded-[36px] bg-[#F8FAFC] overflow-hidden flex flex-col">
                {/* Subtle top bar inside device */}
                <div className="px-5 pt-4 pb-3 flex items-center justify-between shrink-0">
                  <div className="w-16 h-4 rounded-full bg-[#0F172A] mx-auto absolute left-1/2 -translate-x-1/2 top-2.5" />
                  <span className="text-[12px] font-semibold text-[#0F172A] pt-3">Snaply</span>
                  <span className="font-mono text-[11px] text-[#64748B] pt-3">
                    {current.num} / 04
                  </span>
                </div>

                {/* Stacked interactive gradient feature cards */}
                <div className="relative flex-1 px-3.5 pb-4 pt-1 flex flex-col gap-2.5">
                  {POCKET_STEPS.map((step, index) => {
                    const isActive = index === activeIndex;
                    return (
                      <motion.button
                        key={step.num}
                        type="button"
                        layout
                        onClick={() => handleSelectStep(index)}
                        transition={{ type: 'spring', stiffness: 210, damping: 28 }}
                        className={`relative w-full rounded-[22px] overflow-hidden text-left transition-all focus:outline-none ${
                          isActive ? 'flex-[2.6]' : 'flex-[0.62]'
                        }`}
                      >
                        <img
                          src={step.cardImage}
                          alt={step.label}
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover object-center"
                        />
                        <div
                          className={`absolute inset-0 bg-gradient-to-br ${step.cardGradient} ${
                            isActive ? 'opacity-65' : 'opacity-82'
                          } transition-opacity duration-300`}
                        />
                        <div className="relative z-10 h-full p-4 flex flex-col justify-between text-white">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[11px] font-semibold tracking-[0.1em] text-white/90">
                              {step.num}
                            </span>
                            <span className="text-[12px] font-medium text-white/90">
                              {step.label}
                            </span>
                          </div>

                          {isActive && (
                            <motion.div
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.28 }}
                            >
                              <p className="text-[18px] font-semibold tracking-[-0.02em] leading-snug">
                                {step.cardTitle}
                              </p>
                              <p className="mt-1 text-[12px] text-white/85 font-mono">
                                {step.cardMeta}
                              </p>
                            </motion.div>
                          )}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Circular numbered stepper buttons (01–04) */}
          <div className="lg:col-span-3 flex lg:flex-col items-center lg:items-start justify-center gap-4">
            {POCKET_STEPS.map((step, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => handleSelectStep(index)}
                  className="group inline-flex items-center gap-4 focus:outline-none"
                  aria-label={`Show ${step.label}`}
                  aria-pressed={isActive}
                >
                  <span
                    className={`w-12 h-12 rounded-full flex items-center justify-center font-mono text-[13px] font-semibold border transition-all duration-200 ${
                      isActive
                        ? 'bg-[#1D72C8] border-[#1D72C8] text-white shadow-md'
                        : 'bg-white border-[#D6CEC7] text-[#475569] group-hover:border-[#0F172A] group-hover:text-[#0F172A]'
                    }`}
                  >
                    {step.num}
                  </span>
                  <span
                    className={`hidden lg:inline text-[14px] font-medium transition-colors ${
                      isActive ? 'text-[#0F172A]' : 'text-[#64748B] group-hover:text-[#0F172A]'
                    }`}
                  >
                    {step.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
