import React from 'react';
import { Folder, Trash2 } from 'lucide-react';
import { formatDate } from '../../utils/formatters';
import { mediaService } from '../../services/mediaService';

export default function AlbumCard({
  album,
  onClick,
  onDelete,
  canDelete = false,
}) {
  const photoCount = album.mediaCount ?? (album.media?.length || 0);

  return (
    <article
      onClick={onClick}
      className="bg-white dark:bg-[#111827] rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#0F172A]/30 dark:hover:border-[#F8FAFC]/30 transition-colors cursor-pointer overflow-hidden flex flex-col group"
    >
      {/* Preview */}
      <div className="aspect-[16/10] bg-[#F1F5F9] dark:bg-[#1E293B] flex items-center justify-center relative overflow-hidden border-b border-[#E2E8F0] dark:border-[#1E293B]">
        {album.media && album.media.length > 0 ? (
          <div className={`w-full h-full grid gap-0.5 bg-white dark:bg-[#111827] ${album.media.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
            {album.media.slice(0, 4).map((m, idx) => (
              <div key={m.id || idx} className="h-full bg-[#F1F5F9] dark:bg-[#1E293B] overflow-hidden">
                <img
                  src={m.id ? mediaService.getStreamUrl(m.id) : (m.fileUrl || '')}
                  alt={m.fileName || 'Album photo'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-[#64748B] dark:text-[#64748B] gap-1.5">
            <Folder className="w-6 h-6" strokeWidth={1.5} />
            <span className="text-[12px]">Empty album</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className="font-display text-[17px] font-medium tracking-[-0.015em] text-[#0F172A] dark:text-[#F8FAFC] truncate">
            {album.name}
          </h4>
          <p className="text-[12px] text-[#64748B] dark:text-[#64748B] truncate mt-0.5 tabular-nums">
            {album.group?.name ? `${album.group.name} · ` : ''}{photoCount} {photoCount === 1 ? 'item' : 'items'} · {formatDate(album.createdAt)}
          </p>
        </div>

        {canDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (onDelete) onDelete(album);
            }}
            title="Delete album"
            aria-label={`Delete ${album.name}`}
            className="p-1.5 text-[#64748B] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-md transition-colors cursor-pointer shrink-0"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </article>
  );
}
