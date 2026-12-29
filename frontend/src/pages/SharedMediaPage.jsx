import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Image as ImageIcon, Loader2, RefreshCw, Search, Upload, X } from 'lucide-react';
import { groupService } from '../services/groupService';
import { mediaService } from '../services/mediaService';
import { useToast } from '../context/ToastContext';
import PhotoGrid from '../components/albums/PhotoGrid';
import PhotoViewer from '../components/albums/PhotoViewer';
import UploadPhotoModal from '../components/albums/UploadPhotoModal';
import EditMediaModal from '../components/albums/EditMediaModal';
import DragDropZoneOverlay from '../components/common/DragDropZoneOverlay';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import ConfirmDialog from '../components/common/ConfirmDialog';

function normalizeMedia(photo) {
  const id = photo?.id ?? photo?.mediaId;
  return {
    ...photo,
    id,
    mediaId: photo?.mediaId ?? id,
    fileUrl: id != null ? mediaService.getStreamUrl(id) : (photo?.fileUrl || ''),
  };
}

export default function SharedMediaPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialPhotoId = searchParams.get('photoId');

  const { success, error: showError } = useToast();

  const [groups, setGroups] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [searchResults, setSearchResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedGroupId, setSelectedGroupId] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState(initialQuery);

  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);
  const [photoToEdit, setPhotoToEdit] = useState(null);

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadGroupId, setUploadGroupId] = useState('');
  const [uploadFolderId, setUploadFolderId] = useState('');
  const [droppedFiles, setDroppedFiles] = useState([]);

  const [photoToDelete, setPhotoToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handlePageDrop = (files) => {
    if (!files || files.length === 0) return;
    setDroppedFiles(files);
    setUploadModalOpen(true);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const fetchedGroups = await groupService.getAllGroups().catch(() => []);
      setGroups(fetchedGroups || []);

      if (fetchedGroups.length > 0) {
        setUploadGroupId((prev) => prev || fetchedGroups[0].id.toString());
        const firstGroupFolders =
          fetchedGroups[0].folders || fetchedGroups[0].folderDTOs || [];
        if (firstGroupFolders.length > 0) {
          setUploadFolderId((prev) => prev || firstGroupFolders[0].id.toString());
        }

        const results = await Promise.all(
          fetchedGroups.map((g) => mediaService.getAllMediaByGroup(g.id).catch(() => []))
        );
        const allMedia = results.flat().map(normalizeMedia);
        const uniqueMedia = Array.from(new Map(allMedia.map((m) => [m.id, m])).values());
        setPhotos(uniqueMedia);
      } else {
        setPhotos([]);
      }
    } catch (err) {
      showError(err.message || 'Failed to load media');
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Keep local search synced if navigated via header CommandPalette (?q=...)
  useEffect(() => {
    const qParam = searchParams.get('q') || '';
    setSearchQuery(qParam);
  }, [searchParams]);

  // Call backend POST /api/media/search whenever searchQuery or group filter changes
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchResults(null);
      setSearching(false);
      return;
    }

    let cancelled = false;
    setSearching(true);

    const timer = setTimeout(async () => {
      try {
        const res = await mediaService.searchSemantic({
          query: trimmed,
          groupId: selectedGroupId !== 'ALL' ? Number(selectedGroupId) : undefined,
          limit: 50,
        });
        if (!cancelled) {
          setSearchResults(Array.isArray(res) ? res.map(normalizeMedia) : []);
        }
      } catch (err) {
        if (!cancelled) {
          showError(err.message || 'Failed to search photos');
          setSearchResults([]);
        }
      } finally {
        if (!cancelled) {
          setSearching(false);
        }
      }
    }, 280);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, selectedGroupId, showError]);

  const displayedPhotos = searchResults !== null ? searchResults : photos;

  // Open photo lightbox automatically if navigated with ?photoId=
  useEffect(() => {
    if (!initialPhotoId || displayedPhotos.length === 0) return;
    const idx = displayedPhotos.findIndex(
      (p) => String(p.id ?? p.mediaId) === String(initialPhotoId)
    );
    if (idx !== -1) {
      setViewerIndex(idx);
      setViewerOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete('photoId');
      setSearchParams(next, { replace: true });
    }
  }, [initialPhotoId, displayedPhotos, searchParams, setSearchParams]);

  const handleGroupSelect = async (groupId) => {
    setSelectedGroupId(groupId);
    if (groupId === 'ALL') {
      fetchData();
      return;
    }

    setLoading(true);
    try {
      const groupMedia = await mediaService.getAllMediaByGroup(groupId);
      setPhotos((groupMedia || []).map(normalizeMedia));
    } catch (err) {
      showError(err.message || 'Failed to load media for group');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    const next = new URLSearchParams(searchParams);
    if (value.trim()) {
      next.set('q', value);
    } else {
      next.delete('q');
    }
    setSearchParams(next, { replace: true });
  };

  const handleViewPhoto = (photo, index) => {
    setViewerIndex(index);
    setViewerOpen(true);
  };

  const handleDownload = (photo) => {
    const mediaId = photo?.id ?? photo?.mediaId;
    const link = document.createElement('a');
    link.href = mediaService.getDownloadUrl(mediaId);
    link.download = photo.fileName || 'photo';
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDeletePhoto = async () => {
    if (!photoToDelete) return;
    const mediaId = photoToDelete.id ?? photoToDelete.mediaId;
    setDeleting(true);
    try {
      await mediaService.deleteMedia(mediaId);
      success('Photo deleted.');
      setPhotos((prev) => prev.filter((p) => (p.id ?? p.mediaId) !== mediaId));
      setSearchResults((prev) =>
        prev ? prev.filter((p) => (p.id ?? p.mediaId) !== mediaId) : null
      );
      setPhotoToDelete(null);
      if (viewerOpen) setViewerOpen(false);
    } catch (err) {
      showError(err.message || 'Failed to delete photo');
    } finally {
      setDeleting(false);
    }
  };

  const activeUploadGroup = groups.find((g) => g.id.toString() === uploadGroupId);
  const availableUploadFolders =
    activeUploadGroup?.folders || activeUploadGroup?.folderDTOs || [];

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2E8F0] dark:border-[#1E293B] pb-6">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#1D72C8] dark:text-[#38BDF8]">
            Archive
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#0F172A] dark:text-[#F8FAFC] mt-1">
            Media Library
          </h1>
          <p className="text-[14px] text-[#475569] dark:text-[#94A3B8] mt-1.5">
            Search and browse every original photo and video shared across your groups.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" onClick={fetchData} title="Refresh">
            <RefreshCw className="w-4 h-4" />
          </Button>
          {groups.length > 0 && (
            <Button onClick={() => setUploadModalOpen(true)} variant="primary" icon={Upload}>
              Upload
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1 max-w-md relative flex items-center">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            placeholder="Search photos by description, album, or filename..."
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full h-10 pl-10 pr-10 rounded-lg bg-white dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#334155] focus:border-[#1D72C8] dark:focus:border-[#38BDF8] text-[14px] text-[#0F172A] dark:text-[#F8FAFC] placeholder-[#94A3B8] focus:outline-none"
          />
          {searching ? (
            <Loader2 className="w-4 h-4 text-[#1D72C8] animate-spin absolute right-3" />
          ) : (
            searchQuery && (
              <button
                type="button"
                onClick={() => handleSearchChange('')}
                aria-label="Clear search"
                className="absolute right-3 text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )
          )}
        </div>

        {groups.length > 0 && (
          <select
            value={selectedGroupId}
            onChange={(e) => handleGroupSelect(e.target.value)}
            className="h-10 px-3.5 bg-white dark:bg-[#111827] border border-[#CBD5E1] dark:border-[#334155] rounded-lg text-[13.5px] text-[#0F172A] dark:text-[#F8FAFC] focus:outline-none focus:border-[#1D72C8] dark:focus:border-[#38BDF8] cursor-pointer"
          >
            <option value="ALL">All groups ({displayedPhotos.length})</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {searchResults !== null && !searching && (
        <p className="text-[13px] text-[#64748B] dark:text-[#94A3B8] -mt-4">
          Showing <strong className="text-[#0F172A] dark:text-[#F8FAFC]">{displayedPhotos.length}</strong>{' '}
          {displayedPhotos.length === 1 ? 'photo' : 'photos'} matching &ldquo;{searchQuery.trim()}&rdquo;
        </p>
      )}

      {/* Content */}
      {loading || searching ? (
        <div className="py-20 flex justify-center">
          <Loader text={searching ? 'Searching photos...' : 'Loading media...'} />
        </div>
      ) : displayedPhotos.length === 0 ? (
        <EmptyState
          icon={ImageIcon}
          title={searchQuery.trim() ? 'No matching photos' : 'No photos yet'}
          description={
            searchQuery.trim()
              ? `No photos found matching "${searchQuery.trim()}".`
              : groups.length === 0
                ? 'Join or create a group to start sharing photos.'
                : 'Upload photos to any album to populate your library.'
          }
          actionText={groups.length > 0 && !searchQuery.trim() ? 'Upload media' : undefined}
          onAction={groups.length > 0 && !searchQuery.trim() ? () => setUploadModalOpen(true) : undefined}
        />
      ) : (
        <PhotoGrid
          photos={displayedPhotos}
          onViewPhoto={handleViewPhoto}
          onDownloadPhoto={handleDownload}
          onDeletePhoto={(p) => setPhotoToDelete(p)}
          onEditPhoto={(p) => setPhotoToEdit(p)}
          canDelete={true}
        />
      )}

      <PhotoViewer
        isOpen={viewerOpen}
        onClose={() => setViewerOpen(false)}
        photos={displayedPhotos}
        currentIndex={viewerIndex}
        onNavigate={setViewerIndex}
        onDownload={handleDownload}
        onDelete={(p) => setPhotoToDelete(p)}
        onEdit={(p) => setPhotoToEdit(p)}
        canDelete={true}
      />

      {photoToEdit && (
        <EditMediaModal
          isOpen={!!photoToEdit}
          onClose={() => setPhotoToEdit(null)}
          photo={photoToEdit}
          folders={availableUploadFolders}
          onSuccess={() => {
            setPhotoToEdit(null);
            fetchData();
          }}
        />
      )}

      <DragDropZoneOverlay
        onFilesDropped={handlePageDrop}
        title="Drop media to upload"
        subtitle="Release your photos and videos to add them to your archive"
      />

      {uploadModalOpen && (
        <UploadPhotoModal
          isOpen={uploadModalOpen}
          onClose={() => {
            setUploadModalOpen(false);
            setDroppedFiles([]);
          }}
          folderId={uploadFolderId}
          folders={availableUploadFolders}
          groups={groups}
          selectedGroupId={uploadGroupId}
          onGroupChange={(gId) => {
            setUploadGroupId(gId);
            const grp = groups.find((g) => g.id.toString() === gId);
            const grpFolders = grp?.folders || grp?.folderDTOs || [];
            setUploadFolderId(grpFolders.length > 0 ? grpFolders[0].id.toString() : '');
          }}
          initialFiles={droppedFiles}
          onSuccess={() => {
            setUploadModalOpen(false);
            setDroppedFiles([]);
            fetchData();
          }}
        />
      )}

      <ConfirmDialog
        isOpen={!!photoToDelete}
        onClose={() => setPhotoToDelete(null)}
        onConfirm={handleDeletePhoto}
        loading={deleting}
        title="Delete photo"
        message={`Are you sure you want to delete "${photoToDelete?.fileName}"?`}
        confirmText="Delete"
        danger
      />
    </div>
  );
}
