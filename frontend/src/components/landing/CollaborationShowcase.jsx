import React, { useState, useRef } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValueEvent,
} from 'motion/react';
import { Copy, Check, Users, Image as ImageIcon } from 'lucide-react';
import { ALBUM_PRESETS } from './landingData';

// Clean radial camera-dial ticks for the right-edge rotating aperture ring
const DIAL_TICKS = Array.from({ length: 48 }, (_, i) => i);

function FullPageAlbumSlide({ album, index, scrollYProgress }) {
  const count = ALBUM_PRESETS.length;
  // Each new slide sweeps smoothly upward over the previous one with a crisp full-bleed wipe
  const segStart = (index - 0.55) / count;
  const segEnd = (index - 0.08) / count;
  const isFirst = index === 0;

  const clipPath = useTransform(
    scrollYProgress,
    isFirst ? [0, 1] : [Math.max(0, segStart), Math.min(1, segEnd)],
    isFirst
      ? ['inset(0% 0% 0% 0%)', 'inset(0% 0% 0% 0%)']
      : ['inset(100% 0% 0% 0%)', 'inset(0% 0% 0% 0%)']
  );

  // Subtle parallax zoom inside the photo as the scroll progresses
  const scale = useTransform(
    scrollYProgress,
    [Math.max(0, index / count - 0.2), Math.min(1, (index + 1) / count)],
    [1.08, 1.0]
  );

  return (
    <motion.div
      style={{
        clipPath,
        zIndex: index + 1,
      }}
      className="absolute inset-0 w-full h-full will-change-[clip-path]"
    >
      <motion.img
        src={album.image}
        alt={`${album.name} — ${album.location}`}
        referrerPolicy="no-referrer"
        style={{ scale }}
        className="w-full h-full object-cover object-center will-change-transform"
      />

      {/* Measured cinematic edge scrims for strong white typography contrast */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#060E1A]/58 via-[#060E1A]/15 to-[#060E1A]/62 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#060E1A]/75 via-transparent to-[#060E1A]/28 pointer-events-none" />
    </motion.div>
  );
}

export default function CollaborationShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedId, setCopiedId] = useState(null);
  const sectionRef = useRef(null);
  const count = ALBUM_PRESETS.length;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  // Smoothly turn the camera exposure dial as the user scrolls through all 4 albums
  const dialRotation = useTransform(scrollYProgress, [0, 1], [0, -180]);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (typeof window === 'undefined' || window.innerWidth < 1024) return;
    let next = 0;
    if (latest >= (3 - 0.32) / count) next = 3;
    else if (latest >= (2 - 0.32) / count) next = 2;
    else if (latest >= (1 - 0.32) / count) next = 1;
    setActiveIndex((prev) => (prev === next ? prev : next));
  });

  const handleSelectAlbum = (index) => {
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
        const targetY = sectionTop + ((index + 0.35) / count) * scrollable;
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    }
  };

  const handleCopyCode = (targetAlbum) => {
    navigator.clipboard?.writeText(targetAlbum.code).catch(() => {});
    setCopiedId(targetAlbum.id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const activeAlbum = ALBUM_PRESETS[activeIndex];

  return (
    <section
      ref={sectionRef}
      id="albums"
      className="relative w-full bg-[#060E1A] text-white overflow-x-clip lg:h-[420vh]"
    >
      {/* Desktop: Full-page pinned Snapa #Choose inspired showcase with rotating dial */}
      <div className="hidden lg:block sticky top-0 w-full h-screen overflow-hidden">
        {/* Stacked full-bleed wipe slides */}
        {ALBUM_PRESETS.map((album, index) => (
          <FullPageAlbumSlide
            key={album.id}
            album={album}
            index={index}
            scrollYProgress={scrollYProgress}
          />
        ))}

        {/* Monumental left-center anchored heading */}
        <div className="absolute z-30 left-10 xl:left-14 top-1/2 -translate-y-1/2 pointer-events-none select-none">
          <h2 className="text-[clamp(3.6rem,7.2vw,6.75rem)] font-medium tracking-[-0.045em] leading-[0.9] text-white">
            Albums<span className="text-[#38BDF8]">_</span>
          </h2>
        </div>

        {/* Iconic Right-Edge Rotating Camera Dial */}
        <div className="absolute z-30 right-0 top-1/2 -translate-y-1/2 w-[260px] h-[520px] flex items-center justify-end pointer-events-none select-none">
          <motion.svg
            viewBox="0 0 400 400"
            className="w-[460px] h-[460px] -mr-[235px] shrink-0 overflow-visible"
            style={{ rotate: dialRotation }}
          >
            {/* Subtle outer dashed guide ring */}
            <circle
              cx="200"
              cy="200"
              r="142"
              fill="none"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1"
              strokeDasharray="2 7"
            />
            {/* Inner subtle ring */}
            <circle
              cx="200"
              cy="200"
              r="116"
              fill="none"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1"
            />
            {/* Radial tick marks around the dial */}
            {DIAL_TICKS.map((tick) => {
              const angle = (tick / DIAL_TICKS.length) * 360;
              const isMajor = tick % 4 === 0;
              return (
                <line
                  key={tick}
                  x1="200"
                  y1={isMajor ? 22 : 34}
                  x2="200"
                  y2={56}
                  stroke={
                    isMajor
                      ? 'rgba(255,255,255,0.62)'
                      : 'rgba(255,255,255,0.28)'
                  }
                  strokeWidth={isMajor ? '1.25' : '1'}
                  transform={`rotate(${angle} 200 200)`}
                />
              );
            })}
          </motion.svg>

          {/* Horizontal active index marker line intersecting the dial */}
          <div className="absolute right-[78px] top-1/2 -translate-y-1/2 flex items-center gap-2.5">
            <span className="font-mono text-[13px] font-semibold text-white tabular-nums">
              {activeAlbum.num}
            </span>
            <span className="text-[9px] text-white/80">▸</span>
            <span className="w-10 h-[2px] bg-[#38BDF8] rounded-full" />
            <span className="w-1.5 h-1.5 rounded-full bg-white/50" />
            <span className="text-[9px] text-white/80">◂</span>
            <span className="w-7 h-[2px] bg-[#38BDF8]/80 rounded-full" />
          </div>

          {/* Vertical rotated album title riding cleanly along the right edge */}
          <div className="absolute right-7 xl:right-9 top-1/2 -translate-y-1/2 h-[220px] flex items-center justify-center overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.span
                key={activeAlbum.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="text-[19px] font-medium tracking-[0.02em] text-white whitespace-nowrap"
                style={{ writingMode: 'vertical-rl' }}
              >
                {activeAlbum.name}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>

        {/* Top-left editorial location & date stamp */}
        <div className="absolute z-30 top-10 left-10 xl:left-14 pointer-events-none">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeAlbum.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="font-mono text-[12px] uppercase tracking-[0.18em] text-white/85"
            >
              {activeAlbum.date} · {activeAlbum.location}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom bar: active caption, invite code, and clickable 01–04 stepper */}
        <div className="absolute z-30 inset-x-10 xl:inset-x-14 bottom-10 flex items-end justify-between gap-8">
          <div className="max-w-md">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeAlbum.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28 }}
              >
                <p className="text-[15px] leading-relaxed text-white/90">
                  {activeAlbum.caption}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] text-white/75">
                  <span className="inline-flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5" />
                    {activeAlbum.photosCount}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    {activeAlbum.membersCount}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Clickable album step selector */}
          <div
            className="flex items-center gap-2"
            role="tablist"
            aria-label="Featured sample albums"
          >
            {ALBUM_PRESETS.map((preset, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectAlbum(index)}
                  className={`px-3.5 py-2 rounded-full text-[12px] font-medium transition-all duration-200 whitespace-nowrap ${
                    isActive
                      ? 'bg-white text-[#0F172A]'
                      : 'bg-white/12 text-white/80 hover:bg-white/22 hover:text-white backdrop-blur-sm'
                  }`}
                >
                  <span className="font-mono mr-1.5 opacity-75">
                    {preset.num}
                  </span>
                  {preset.name}
                </button>
              );
            })}
          </div>

          {/* Copy invite code pill */}
          <button
            type="button"
            onClick={() => handleCopyCode(activeAlbum)}
            className="inline-flex items-center gap-3 bg-white/95 hover:bg-white text-[#0F172A] rounded-full px-5 py-2.5 text-[13px] font-medium shadow-lg transition-colors whitespace-nowrap"
          >
            <span className="font-mono font-semibold tracking-[0.06em]">
              {activeAlbum.code}
            </span>
            {copiedId === activeAlbum.id ? (
              <Check className="w-4 h-4 text-[#1D72C8]" />
            ) : (
              <Copy className="w-4 h-4 text-[#64748B]" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet: Full-bleed swipe/tap transition stage */}
      <div className="lg:hidden relative w-full min-h-[84svh] flex flex-col justify-between overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeAlbum.id}
            initial={{ opacity: 0.4, clipPath: 'inset(100% 0% 0% 0%)' }}
            animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <img
              src={activeAlbum.image}
              alt={`${activeAlbum.name} — ${activeAlbum.location}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#060E1A]/55 via-[#060E1A]/20 to-[#060E1A]/85 pointer-events-none" />
          </motion.div>
        </AnimatePresence>

        <div className="relative z-10 px-6 pt-12 flex items-center justify-between">
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/90">
            {activeAlbum.date} · {activeAlbum.location}
          </span>
          <span className="font-mono text-[13px] font-semibold text-white">
            {activeAlbum.num} / 0{count}
          </span>
        </div>

        <div className="relative z-10 px-6">
          <h2 className="text-[clamp(2.8rem,12vw,4.2rem)] font-medium tracking-[-0.045em] leading-[0.9] text-white">
            Albums<span className="text-[#38BDF8]">_</span>
          </h2>
        </div>

        <div className="relative z-10 px-6 pb-10 flex flex-col gap-5">
          <div>
            <h3 className="text-[24px] font-semibold tracking-[-0.02em] text-white">
              {activeAlbum.name}
            </h3>
            <p className="mt-1.5 text-[14px] text-white/85 leading-relaxed">
              {activeAlbum.caption}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {ALBUM_PRESETS.map((preset, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectAlbum(index)}
                  className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-colors ${
                    isActive
                      ? 'bg-white text-[#0F172A]'
                      : 'bg-white/15 text-white/85 backdrop-blur-sm'
                  }`}
                >
                  {preset.num} {preset.name}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => handleCopyCode(activeAlbum)}
            className="inline-flex items-center gap-2.5 self-start bg-white/95 text-[#0F172A] rounded-full px-4 py-2 text-[12px] font-medium shadow-md"
          >
            <span className="font-mono font-semibold tracking-[0.06em]">
              {activeAlbum.code}
            </span>
            {copiedId === activeAlbum.id ? (
              <Check className="w-3.5 h-3.5 text-[#1D72C8]" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-[#64748B]" />
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
