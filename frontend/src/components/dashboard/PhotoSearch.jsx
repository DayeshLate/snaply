import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Search,
  X,
  Image as ImageIcon,
  Film,
  RefreshCw,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { mediaService } from '../../services/mediaService';

function normalizeMediaItem(photo) {
  const id = photo?.id ?? photo?.mediaId;
  return {
    ...photo,
    id,
    mediaId: photo?.mediaId ?? id,
    fileUrl: id != null ? mediaService.getStreamUrl(id) : (photo?.fileUrl || ''),
  };
}

export default function PhotoSearch({
  allMedia = [],
  groups = [],
  onSelectPhoto,
}) {
  const [query, setQuery] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState('ALL');
  const [activeTypeFilter, setActiveTypeFilter] = useState('ALL'); // ALL | IMAGE | VIDEO
  const [minSimilarity, setMinSimilarity] = useState(0.25);

  const [semanticResults, setSemanticResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  const [status, setStatus] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState(null);

  const loadStatus = useCallback(async () => {
    try {
      const data = await mediaService.getEmbeddingStatus();
      setStatus(data);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const performSearch = useCallback(async (searchQuery, groupId, similarity) => {
    const trimmed = (searchQuery || '').trim();
    if (!trimmed) {
      setSemanticResults([]);
      setHasSearched(false);
      setIsSearching(false);
      setSearchError(null);
      return;
    }

    setIsSearching(true);
    setSearchError(null);

    try {
      const results = await mediaService.searchSemantic({
        query: trimmed,
        groupId: groupId !== 'ALL' ? Number(groupId) : undefined,
        minSimilarity: similarity,
        limit: 24,
      });

      const normalized = Array.isArray(results) ? results.map(normalizeMediaItem) : [];
      setSemanticResults(normalized);
      setHasSearched(true);
    } catch (err) {
      setSearchError(
        err.response?.data?.message || err.message || 'Search encountered an issue.'
      );
      setSemanticResults([]);
      setHasSearched(true);
    } finally {
      setIsSearching(false);
    }
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setSemanticResults([]);
      setHasSearched(false);
      setSearchError(null);
      return;
    }

    const timer = setTimeout(() => {
      performSearch(query, selectedGroupId, minSimilarity);
    }, 300);

    return () => clearTimeout(timer);
  }, [query, selectedGroupId, minSimilarity, performSearch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      performSearch(query, selectedGroupId, minSimilarity);
    }
  };

  const handleTriggerSyncAll = async () => {
    setIsSyncing(true);
    setSyncMessage(null);
    try {
      const res = await mediaService.indexAllEmbeddings();
      setSyncMessage(`Indexing queued for ${res?.enqueuedCount || 0} photos.`);
      setTimeout(() => {
        loadStatus();
        setIsSyncing(false);
      }, 900);
    } catch {
      setIsSyncing(false);
      setSyncMessage('Unable to start photo indexing right now.');
    }
  };

  const displayResults = useMemo(() => {
    let list = hasSearched
      ? semanticResults
      : allMedia.slice(0, 12).map(normalizeMediaItem);

    if (activeTypeFilter === 'IMAGE') {
      list = list.filter((m) => !m.mimeType || !m.mimeType.startsWith('video/'));
    } else if (activeTypeFilter === 'VIDEO') {
      list = list.filter((m) => m.mimeType && m.mimeType.startsWith('video/'));
    }

    if (!hasSearched && selectedGroupId !== 'ALL') {
      list = list.filter((m) => String(m.groupId) === String(selectedGroupId));
    }

    return list;
  }, [hasSearched, semanticResults, allMedia, activeTypeFilter, selectedGroupId]);

  return (
    <section className="rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] p-5 sm:p-6 space-y-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-bold tracking-[-0.02em] text-[#0F172A] dark:text-[#F8FAFC]">
            Search Photos
          </h2>
          <p className="text-[13px] text-[#64748B] dark:text-[#94A3B8] mt-0.5">
            Find photos and videos across your groups by description, album, or filename.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {status && (
            <span className="text-[12px] font-mono text-[#64748B] dark:text-[#94A3B8] px-2.5 py-1 rounded-md bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] tabular-nums">
              {status.completedCount ?? 0}/{status.totalMedia ?? allMedia.length} indexed
            </span>
          )}
          <button
            type="button"
            onClick={handleTriggerSyncAll}
            disabled={isSyncing}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#EFF6FF] dark:bg-[#1E293B] hover:bg-[#DBEAFE] dark:hover:bg-[#334155] border border-[#BFDBFE] dark:border-[#334155] text-[#1D72C8] dark:text-[#38BDF8] text-[12px] font-semibold transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Indexing...' : 'Sync index'}</span>
          </button>
        </div>
      </div>

      {syncMessage && (
        <div className="text-[12.5px] px-3.5 py-2 rounded-lg bg-[#ECFDF5] dark:bg-[#052E16]/40 text-[#065F46] dark:text-[#86EFAC] border border-[#A7F3D0] dark:border-[#166534] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{syncMessage}</span>
        </div>
      )}

      {/* Search Form */}
      <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
        <div className="relative flex-1 flex items-center">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search photos: e.g. sunset beach, mountain hike, family dinner..."
            aria-label="Search photos"
            className="w-full h-11 pl-10 pr-10 rounded-lg bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#334155] focus:border-[#1D72C8] dark:focus:border-[#38BDF8] focus:ring-2 focus:ring-[#1D72C8]/15 text-[14px] text-[#0F172A] dark:text-[#F8FAFC] placeholder-[#94A3B8] focus:outline-none transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3 p-1 rounded text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <button
          type="submit"
          disabled={isSearching || !query.trim()}
          className="h-11 px-4 rounded-lg bg-[#1D72C8] hover:bg-[#155BA3] text-white text-[13.5px] font-semibold transition-colors cursor-pointer disabled:opacity-50 shrink-0"
        >
          {isSearching ? 'Searching...' : 'Search'}
        </button>
      </form>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-[12.5px]">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-0.5 rounded-lg bg-[#F1F5F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B]">
            {[
              { id: 'ALL', label: 'All' },
              { id: 'IMAGE', label: 'Photos' },
              { id: 'VIDEO', label: 'Videos' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setActiveTypeFilter(f.id)}
                className={`px-3 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                  activeTypeFilter === f.id
                    ? 'bg-white dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {groups.length > 0 && (
            <select
              value={selectedGroupId}
              onChange={(e) => setSelectedGroupId(e.target.value)}
              aria-label="Filter by group"
              className="h-8 px-2.5 rounded-lg bg-white dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#334155] text-[#0F172A] dark:text-[#F8FAFC] font-medium focus:outline-none focus:border-[#1D72C8]"
            >
              <option value="ALL">All groups</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[#64748B] dark:text-[#94A3B8] font-medium">Match:</span>
          <select
            value={minSimilarity}
            onChange={(e) => setMinSimilarity(Number(e.target.value))}
            aria-label="Match sensitivity"
            className="h-8 px-2.5 rounded-lg bg-white dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#334155] text-[#0F172A] dark:text-[#F8FAFC] font-medium focus:outline-none focus:border-[#1D72C8]"
          >
            <option value={0.2}>Broad (20%)</option>
            <option value={0.25}>Standard (25%)</option>
            <option value={0.35}>Precise (35%)</option>
            <option value={0.5}>Strict (50%)</option>
          </select>
        </div>
      </div>

      {searchError && (
        <div className="p-3 rounded-lg bg-[#FEF2F2] dark:bg-[#450A0A]/40 border border-[#FECACA] dark:border-[#7F1D1D] text-[12.5px] text-[#991B1B] dark:text-[#FCA5A5] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{searchError}</span>
        </div>
      )}

      {/* Results Header & Grid (show when user searched or has media) */}
      {(hasSearched || isSearching || displayResults.length > 0) && (
        <div className="space-y-3 pt-2 border-t border-[#F1F5F9] dark:border-[#1E293B]">
          <div className="flex items-center justify-between text-[13px]">
            <span className="font-semibold text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-2">
              {hasSearched
                ? `Search results (${displayResults.length})`
                : 'Recent photos'}
              {isSearching && (
                <Loader2 className="w-3.5 h-3.5 text-[#1D72C8] animate-spin" />
              )}
            </span>
            {hasSearched && query && (
              <span className="text-[12px] text-[#64748B] dark:text-[#94A3B8]">
                for &ldquo;{query.trim()}&rdquo;
              </span>
            )}
          </div>

          {displayResults.length === 0 && !isSearching ? (
            <div className="p-8 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-dashed border-[#CBD5E1] dark:border-[#334155] text-center space-y-1.5">
              <ImageIcon className="w-7 h-7 text-[#94A3B8] mx-auto" />
              <p className="text-[13.5px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                No photos found for &ldquo;{query.trim()}&rdquo;
              </p>
              <p className="text-[12.5px] text-[#64748B] dark:text-[#94A3B8]">
                Try a different description or lower the match sensitivity filter.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {displayResults.map((photo, idx) => {
                const isVideo = photo.mimeType?.startsWith('video/');
                const similarityScore =
                  photo.similarity != null ? Math.round(photo.similarity * 100) : null;

                return (
                  <button
                    key={photo.id || idx}
                    type="button"
                    onClick={() => onSelectPhoto && onSelectPhoto(photo, idx, displayResults)}
                    className="group relative aspect-square rounded-xl overflow-hidden bg-[#F1F5F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#1D72C8] dark:hover:border-[#38BDF8] transition-all text-left cursor-pointer"
                  >
                    {isVideo ? (
                      <video
                        src={photo.fileUrl}
                        className="w-full h-full object-cover"
                        muted
                        playsInline
                        preload="metadata"
                      />
                    ) : (
                      <img
                        src={photo.fileUrl}
                        alt={photo.fileName || 'Matched photo'}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/80 via-[#0F172A]/15 to-transparent" />

                    {similarityScore !== null && (
                      <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-[#1D72C8] text-white text-[10px] font-mono font-semibold shadow-sm">
                        {similarityScore}%
                      </span>
                    )}

                    {isVideo && (
                      <span className="absolute top-2 right-2 p-1 rounded bg-[#0F172A]/70 text-white">
                        <Film className="w-3 h-3" />
                      </span>
                    )}

                    <div className="absolute bottom-2 left-2 right-2 text-white">
                      <p className="text-[11.5px] font-semibold truncate">
                        {photo.fileName}
                      </p>
                      <p className="text-[10px] text-white/75 truncate">
                        {photo.folderName || photo.groupName || 'Album'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
