import React from 'react';
import { Plus, KeyRound } from 'lucide-react';
import MemoryStack3D from '../3d/MemoryStack3D';
import StatCounter from './StatCounter';

export default function HomeHeroSection({
  groupCount = 0,
  photoCount = 0,
  pendingRequestCount = 0,
  samplePhotos = [],
  onCreateGroup,
  onCreateAlbum,
  onJoinWithCode,
  scrollerRef,
}) {
  const handleCreate = onCreateGroup || onCreateAlbum;

  return (
    <section className="space-y-6">
      {/* Primary Actions */}
      <div className="flex items-center justify-end gap-2.5 shrink-0">
        {onJoinWithCode && (
          <button
            onClick={onJoinWithCode}
            className="px-4 py-2 rounded-md bg-white dark:bg-[#111827] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] text-[13px] font-medium transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <KeyRound className="w-3.5 h-3.5 text-[#64748B]" />
            <span>Join with code</span>
          </button>
        )}

        <button
          onClick={handleCreate}
          className="px-4 py-2 rounded-lg bg-[#1D72C8] hover:bg-[#155BA3] dark:bg-[#0284C7] dark:hover:bg-[#0EA5E9] text-white text-[13px] font-semibold transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-[0_1px_2px_rgba(15,23,42,0.1)]"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={2.2} />
          <span>New group</span>
        </button>
      </div>

      {/* Hairline Stat Strip (Unboxed, tabular figures) */}
      <div className="grid grid-cols-3 border-y border-[#E2E8F0] dark:border-[#1E293B] divide-x divide-[#E2E8F0] dark:divide-[#1E293B]">
        <div className="py-5 pr-4 sm:pr-8">
          <p className="text-[12px] text-[#64748B] dark:text-[#64748B]">Groups</p>
          <p className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#0F172A] dark:text-[#F8FAFC] tabular-nums mt-1">
            <StatCounter targetValue={groupCount} />
          </p>
        </div>

        <div className="py-5 px-4 sm:px-8">
          <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8]">Photos &amp; Videos</p>
          <p className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#0F172A] dark:text-[#F8FAFC] tabular-nums mt-1">
            <StatCounter targetValue={photoCount} />
          </p>
        </div>

        <div className="py-5 pl-4 sm:pl-8">
          <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8]">Pending Requests</p>
          <p className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#0F172A] dark:text-[#F8FAFC] tabular-nums mt-1">
            <StatCounter targetValue={pendingRequestCount} />
          </p>
        </div>
      </div>

      {/* Archival Photo Preview Strip */}
      <MemoryStack3D photos={samplePhotos} scrollerRef={scrollerRef} />
    </section>
  );
}
