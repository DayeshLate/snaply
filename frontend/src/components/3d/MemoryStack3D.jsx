import React, { useMemo } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { mediaService } from '../../services/mediaService';

export default function MemoryStack3D({ photos = [] }) {
  const photoList = useMemo(() => {
    return photos
      .map((p) => {
        if (typeof p === 'string') return { url: p, name: 'Archive photograph' };
        const mediaId = p?.id ?? p?.mediaId;
        const url = mediaId != null ? mediaService.getStreamUrl(mediaId) : (p?.fileUrl || p?.url || '');
        return {
          url,
          name: p?.fileName || p?.originalName || 'Archive photograph',
        };
      })
      .filter((p) => Boolean(p.url))
      .slice(0, 4);
  }, [photos]);

  if (photoList.length === 0) {
    return (
      <div className="w-full py-12 px-6 rounded-lg border border-dashed border-[#E2E8F0] dark:border-[#1E293B] bg-[#F1F5F9]/50 dark:bg-[#111827]/60 flex flex-col items-center justify-center text-center">
        <ImageIcon className="w-6 h-6 text-[#64748B] dark:text-[#64748B] mb-3" strokeWidth={1.5} />
        <p className="text-[14px] font-medium text-[#0F172A] dark:text-[#F8FAFC]">
          Your archive is ready for photos
        </p>
        <p className="text-[13px] text-[#64748B] dark:text-[#64748B] mt-1 max-w-sm">
          Upload original images or videos to any album and your latest moments will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-[#64748B] dark:text-[#64748B]">
          Recent Highlights
        </span>
        <span className="text-[12px] font-mono tabular-nums text-[#64748B] dark:text-[#64748B]">
          {photoList.length} shown
        </span>
      </div>

      <div
        className={`grid gap-3 ${
          photoList.length === 1
            ? 'grid-cols-1'
            : photoList.length === 2
              ? 'grid-cols-1 sm:grid-cols-2'
              : photoList.length === 3
                ? 'grid-cols-1 sm:grid-cols-3'
                : 'grid-cols-2 lg:grid-cols-4'
        }`}
      >
        {photoList.map((item, idx) => (
          <figure
            key={`${item.url}-${idx}`}
            className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F1F5F9] dark:bg-[#1E293B]"
          >
            <img
              src={item.url}
              alt={item.name}
              referrerPolicy="no-referrer"
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          </figure>
        ))}
      </div>
    </div>
  );
}
