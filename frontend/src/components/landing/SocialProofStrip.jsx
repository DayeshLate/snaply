import React from 'react';
import { motion } from 'motion/react';

const PILLARS = [
  { num: '01', title: 'Full-resolution originals', note: 'Untouched files up to 6K' },
  { num: '02', title: 'Invite-only access', note: 'Private codes, zero public feeds' },
  { num: '03', title: 'Instant photo search', note: 'Find scenes, not filenames' },
  { num: '04', title: 'Built-in group chat', note: 'Notes right beside the album' },
];

export default function SocialProofStrip() {
  return (
    <section
      id="about"
      className="w-full bg-[#FAF3EF] text-[#0F172A] py-24 md:py-36 px-6 md:px-10"
    >
      <div className="max-w-[1400px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
        >
          <div className="lg:col-span-3">
            <span className="font-mono text-[12px] uppercase tracking-[0.16em] text-[#64748B]">
              About Snaply
            </span>
          </div>

          <div className="lg:col-span-9">
            <h2 className="text-[clamp(1.85rem,3.6vw,3.35rem)] font-medium leading-[1.12] tracking-[-0.035em] text-[#0F172A] max-w-[24ch]">
              Snaply is a private collaborative photo library built for people who want sharper photos and albums worth keeping.
            </h2>

            <p className="mt-7 text-[16px] md:text-[18px] leading-[1.6] text-[#475569] max-w-[56ch]">
              Replace scattered messaging threads and crushed thumbnails with one calm workspace where invited friends and family upload, search, and download every original frame.
            </p>
          </div>
        </motion.div>

        <div className="mt-16 md:mt-24 pt-8 border-t border-[#E2D9D3] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {PILLARS.map((item) => (
            <div key={item.num} className="flex flex-col gap-1.5">
              <span className="font-mono text-[12px] font-medium text-[#1D72C8]">
                {item.num}
              </span>
              <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[#0F172A]">
                {item.title}
              </h3>
              <p className="text-[14px] text-[#64748B]">{item.note}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
