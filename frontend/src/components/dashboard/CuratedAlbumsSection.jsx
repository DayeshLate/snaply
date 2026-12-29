import React from 'react';
import { FolderLock, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import FolderCard3D from '../3d/FolderCard3D';

export default function CuratedAlbumsSection({
  albums = [],
  onCreateAlbum,
}) {
  const navigate = useNavigate();

  const handleOpenAlbum = (album) => {
    const targetGroupId = album.groupId || album.group?.id;
    if (targetGroupId) {
      navigate(`/groups/${targetGroupId}?tab=albums&folderId=${album.id}`);
    } else {
      navigate('/albums');
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between border-b border-[#E2E8F0] dark:border-[#1E293B] pb-3">
        <div className="flex items-baseline gap-2.5">
          <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-[#0F172A] dark:text-[#F8FAFC]">
            Albums
          </h2>
          <span className="text-[12px] font-mono tabular-nums text-[#64748B] dark:text-[#64748B]">
            {albums.length}
          </span>
        </div>

        <Link
          to="/albums"
          className="text-[13px] text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] flex items-center gap-1 transition-colors"
        >
          <span>View all</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {albums.length === 0 ? (
        <div className="p-10 rounded-lg border border-dashed border-[#E2E8F0] dark:border-[#1E293B] bg-[#F1F5F9]/40 dark:bg-[#111827]/50 text-center space-y-3">
          <FolderLock className="w-6 h-6 text-[#64748B] dark:text-[#64748B] mx-auto" strokeWidth={1.5} />
          <p className="text-[14px] font-medium text-[#0F172A] dark:text-[#F8FAFC]">
            No albums yet
          </p>
          <button
            onClick={onCreateAlbum}
            className="px-4 py-2 rounded-md bg-[#0F172A] dark:bg-[#F8FAFC] text-[#F8FAFC] dark:text-[#0F172A] text-[13px] font-medium cursor-pointer hover:opacity-90 transition-opacity"
          >
            Create first album
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {albums.slice(0, 6).map((album) => (
            <FolderCard3D
              key={album.id}
              album={album}
              onClick={handleOpenAlbum}
            />
          ))}
        </div>
      )}
    </section>
  );
}
