import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  FolderLock,
  Users,
  Image as ImageIcon,
  Plus,
  Moon,
  Sun,
  HardDrive,
  Upload,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { mediaService } from '../../services/mediaService';

export default function CommandPalette({
  isOpen,
  onClose,
  onCreateAlbum,
  onCreateGroup,
  onUploadMedia,
  groups = [],
  albums = [],
}) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [photoResults, setPhotoResults] = useState([]);
  const [searchingPhotos, setSearchingPhotos] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setPhotoResults([]);
      setSearchingPhotos(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Query backend /api/media/search for matching photos as user types
  useEffect(() => {
    if (!isOpen) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setPhotoResults([]);
      setSearchingPhotos(false);
      return;
    }

    let cancelled = false;
    setSearchingPhotos(true);
    const timer = setTimeout(async () => {
      try {
        const res = await mediaService.searchSemantic({
          query: trimmed,
          limit: 6,
        });
        if (!cancelled) {
          setPhotoResults(Array.isArray(res) ? res : []);
        }
      } catch {
        if (!cancelled) {
          setPhotoResults([]);
        }
      } finally {
        if (!cancelled) {
          setSearchingPhotos(false);
        }
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, isOpen]);

  const defaultActions = [
    {
      id: 'create-album',
      title: 'Create New Album',
      subtitle: 'Create a shared album inside a group',
      icon: Plus,
      category: 'Actions',
      run: () => {
        onClose();
        onCreateAlbum && onCreateAlbum();
      },
    },
    {
      id: 'create-group',
      title: 'Create New Group',
      subtitle: 'Start a collaborative workspace circle',
      icon: Users,
      category: 'Actions',
      run: () => {
        onClose();
        onCreateGroup && onCreateGroup();
      },
    },
    {
      id: 'upload-media',
      title: 'Upload Photos or Videos',
      subtitle: 'Add media to an existing album',
      icon: Upload,
      category: 'Actions',
      run: () => {
        onClose();
        onUploadMedia && onUploadMedia();
      },
    },
    {
      id: 'toggle-theme',
      title: isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode',
      subtitle: 'Toggle dashboard visual theme',
      icon: isDark ? Sun : Moon,
      category: 'Preferences',
      run: () => {
        toggleTheme();
        onClose();
      },
    },
    {
      id: 'nav-dashboard',
      title: 'Go to Overview',
      subtitle: 'Groups, photo search & activity',
      icon: Search,
      category: 'Navigation',
      run: () => {
        onClose();
        navigate('/dashboard');
      },
    },
    {
      id: 'nav-albums',
      title: 'Go to Albums',
      subtitle: 'Browse all shared album folders',
      icon: FolderLock,
      category: 'Navigation',
      run: () => {
        onClose();
        navigate('/albums');
      },
    },
    {
      id: 'nav-groups',
      title: 'Go to Groups',
      subtitle: 'View collaborative workspace circles',
      icon: Users,
      category: 'Navigation',
      run: () => {
        onClose();
        navigate('/groups');
      },
    },
    {
      id: 'nav-shared',
      title: 'Go to Media Library',
      subtitle: 'Search & explore all photos and videos',
      icon: ImageIcon,
      category: 'Navigation',
      run: () => {
        onClose();
        navigate('/shared');
      },
    },
    {
      id: 'nav-settings',
      title: 'Google Drive & Settings',
      subtitle: 'Manage cloud backup & credentials',
      icon: HardDrive,
      category: 'Navigation',
      run: () => {
        onClose();
        navigate('/settings');
      },
    },
  ];

  const dynamicItems = [
    ...groups.map((g) => ({
      id: `group-${g.id}`,
      title: `Group: ${g.name}`,
      subtitle: `${g.groupMembers?.length || 1} members • ${g.description || 'Workspace'}`,
      icon: Users,
      category: 'Groups',
      run: () => {
        onClose();
        navigate(`/groups/${g.id}`);
      },
    })),
    ...albums.map((a) => ({
      id: `album-${a.id}`,
      title: `Album: ${a.name}`,
      subtitle: `${a.media?.length || 0} media items`,
      icon: FolderLock,
      category: 'Albums',
      run: () => {
        onClose();
        if (a.groupId || a.group?.id) {
          navigate(`/groups/${a.groupId || a.group.id}?tab=albums`);
        } else {
          navigate('/albums');
        }
      },
    })),
  ];

  const photoItems = photoResults.map((p) => {
    const mediaId = p.mediaId ?? p.id;
    const matchPct = p.similarity != null ? `${Math.round(p.similarity * 100)}% match · ` : '';
    return {
      id: `photo-${mediaId}`,
      title: p.fileName || 'Matched photo',
      subtitle: `${matchPct}${p.folderName || p.groupName || 'Media Library'}`,
      icon: ImageIcon,
      thumbUrl: mediaId != null ? mediaService.getStreamUrl(mediaId) : p.fileUrl,
      category: 'Photo',
      run: () => {
        onClose();
        navigate(
          `/shared?q=${encodeURIComponent(query.trim())}&photoId=${encodeURIComponent(mediaId)}`
        );
      },
    };
  });

  const allNavItems = [...defaultActions, ...dynamicItems];
  const filteredNavItems = allNavItems.filter((item) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      (item.subtitle && item.subtitle.toLowerCase().includes(q)) ||
      (item.category && item.category.toLowerCase().includes(q))
    );
  });

  const combinedResults = query.trim()
    ? [...photoItems, ...filteredNavItems.slice(0, 6)]
    : filteredNavItems.slice(0, 8);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, combinedResults.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(
        (prev) => (prev - 1 + combinedResults.length) % Math.max(1, combinedResults.length)
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const current = combinedResults[selectedIndex];
      if (current) {
        current.run();
      } else if (query.trim()) {
        onClose();
        navigate(`/shared?q=${encodeURIComponent(query.trim())}`);
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-20 px-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#0F172A]/50 dark:bg-black/70 backdrop-blur-[2px]"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: -8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: -8 }}
          transition={{ duration: 0.18 }}
          className="relative w-full max-w-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl shadow-2xl overflow-hidden z-10"
        >
          {/* Search Input */}
          <div className="flex items-center px-4 border-b border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0B1120]">
            <Search className="w-4.5 h-4.5 text-[#64748B] shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIndex(0);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Search photos, albums, groups, or actions..."
              className="w-full px-3 py-3.5 bg-transparent text-[14px] text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none"
            />
            {searchingPhotos && (
              <Loader2 className="w-4 h-4 text-[#1D72C8] animate-spin mr-2 shrink-0" />
            )}
            <kbd className="text-[10px] font-mono font-semibold bg-white dark:bg-[#1E293B] text-[#64748B] dark:text-[#94A3B8] px-1.5 py-0.5 rounded border border-[#E2E8F0] dark:border-[#334155]">
              ESC
            </kbd>
          </div>

          {/* Results */}
          <div className="max-h-96 overflow-y-auto p-2 space-y-1">
            {combinedResults.length === 0 ? (
              <div className="p-8 text-center text-[13px] text-[#64748B] dark:text-[#94A3B8]">
                {searchingPhotos
                  ? `Searching photos for "${query}"...`
                  : `No photos, albums, or actions found for "${query}"`}
              </div>
            ) : (
              combinedResults.map((item, idx) => {
                const Icon = item.icon;
                const isSelected = idx === selectedIndex;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => item.run()}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-colors text-left ${
                      isSelected
                        ? 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC]'
                        : 'text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]/60'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {item.thumbUrl ? (
                        <img
                          src={item.thumbUrl}
                          alt={item.title}
                          className="w-10 h-10 rounded-lg object-cover border border-[#E2E8F0] dark:border-[#334155] shrink-0"
                        />
                      ) : (
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-[#1D72C8] text-white'
                              : 'bg-[#F1F5F9] dark:bg-[#0F172A] text-[#1D72C8] dark:text-[#38BDF8]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-semibold truncate text-[#0F172A] dark:text-[#F8FAFC]">
                          {item.title}
                        </p>
                        <p className="text-[11.5px] truncate mt-0.5 text-[#64748B] dark:text-[#94A3B8]">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pl-2 shrink-0">
                      <span
                        className={`text-[10.5px] font-semibold px-2 py-0.5 rounded ${
                          item.category === 'Photo'
                            ? 'bg-[#EFF6FF] dark:bg-[#0C4A6E]/50 text-[#1D72C8] dark:text-[#38BDF8]'
                            : 'bg-[#F1F5F9] dark:bg-[#0F172A] text-[#64748B] dark:text-[#94A3B8]'
                        }`}
                      >
                        {item.category}
                      </span>
                      {isSelected && (
                        <ArrowRight className="w-3.5 h-3.5 text-[#1D72C8] dark:text-[#38BDF8]" />
                      )}
                    </div>
                  </button>
                );
              })
            )}

            {query.trim() && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate(`/shared?q=${encodeURIComponent(query.trim())}`);
                }}
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-[#BFDBFE] dark:border-[#1E293B] bg-[#F0F9FF] dark:bg-[#0F172A] hover:bg-[#E0F2FE] dark:hover:bg-[#1E293B] text-[12.5px] font-semibold text-[#1D72C8] dark:text-[#38BDF8] flex items-center justify-between cursor-pointer transition-colors"
              >
                <span>View all photo results for &ldquo;{query.trim()}&rdquo;</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-2.5 border-t border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0B1120] flex items-center justify-between text-[11.5px] text-[#64748B]">
            <div className="flex items-center gap-4">
              <span>↑↓ Navigate</span>
              <span>↵ Open</span>
            </div>
            <span className="font-semibold text-[#1D72C8] dark:text-[#38BDF8]">
              Photo Search Enabled
            </span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
