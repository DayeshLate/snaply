import React from 'react';
import { FolderLock } from 'lucide-react';
import { formatDate } from '../../utils/formatters';
import { mediaService } from '../../services/mediaService';

export default function FolderCard3D({ album, onClick }) {
  const realPhotos = (album.media || [])
    .map((m) => {
      if (typeof m === 'string') return m;
      const mediaId = m?.id ?? m?.mediaId;
      return mediaId != null ? mediaService.getStreamUrl(mediaId) : (m?.fileUrl || m?.url || '');
    })
    .filter(Boolean)
    .slice(0, 3);

  const count = album.mediaCount ?? (album.media?.length || 0);

  return (
    <article
      onClick={() => onClick && onClick(album)}
      className="group cursor-pointer rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111827] overflow-hidden hover:border-[#0F172A]/30 dark:hover:border-[#F8FAFC]/30 transition-colors flex flex-col"
    >
      {/* Photo Preview Area */}
      <div className="relative aspect-[16/10] bg-[#F1F5F9] dark:bg-[#1E293B] overflow-hidden border-b border-[#E2E8F0] dark:border-[#1E293B]">
        {realPhotos.length === 0 ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-[#64748B] dark:text-[#64748B]">
            <FolderLock className="w-6 h-6 mb-1.5" strokeWidth={1.5} />
            <span className="text-[12px]">Empty album</span>
          </div>
        ) : realPhotos.length === 1 ? (
          <img
            src={realPhotos[0]}
            alt={album.name || 'Album cover'}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : realPhotos.length === 2 ? (
          <div className="grid grid-cols-2 gap-0.5 w-full h-full bg-white dark:bg-[#111827]">
            {realPhotos.map((url, i) => (
              <img
                key={i}
                src={url}
                alt={`${album.name || 'Album'} preview ${i + 1}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-0.5 w-full h-full bg-white dark:bg-[#111827]">
            <div className="col-span-2 h-full overflow-hidden">
              <img
                src={realPhotos[0]}
                alt={`${album.name || 'Album'} cover`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </div>
            <div className="grid grid-rows-2 gap-0.5 h-full">
              <div className="overflow-hidden">
                <img
                  src={realPhotos[1]}
                  alt={`${album.name || 'Album'} preview 2`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="overflow-hidden">
                <img
                  src={realPhotos[2]}
                  alt={`${album.name || 'Album'} preview 3`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Metadata */}
      <div className="p-4 flex flex-col gap-1">
        <h3 className="font-display text-[17px] font-medium tracking-[-0.015em] text-[#0F172A] dark:text-[#F8FAFC] truncate">
          {album.name}
        </h3>
        <p className="text-[12px] text-[#64748B] dark:text-[#64748B] truncate tabular-nums">
          {album.group?.name || album.groupName || 'Shared Group'} · {count} {count === 1 ? 'item' : 'items'} · {formatDate(album.createdAt || new Date())}
        </p>
      </div>
    </article>
  );
}
