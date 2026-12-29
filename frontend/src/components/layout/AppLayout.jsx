import React, { useState, useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import ChatPanel from '../chat/ChatPanel';
import MobileNavigation from './MobileNavigation';
import CommandPalette from '../dashboard/CommandPalette';
import GroupFormModal from '../groups/GroupFormModal';
import JoinWithCodeModal from '../groups/JoinWithCodeModal';
import CreateFolderModal from '../albums/CreateFolderModal';
import UploadPhotoModal from '../albums/UploadPhotoModal';
import { groupService } from '../../services/groupService';
import { folderService } from '../../services/folderService';
import { useToast } from '../../context/ToastContext';

export default function AppLayout() {
  const location = useLocation();
  const toast = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatDrawerOpen, setChatDrawerOpen] = useState(false);
  const [customChatGroupId, setCustomChatGroupId] = useState(null);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [createAlbumModalOpen, setCreateAlbumModalOpen] = useState(false);
  const [createGroupModalOpen, setCreateGroupModalOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);

  const [groups, setGroups] = useState([]);
  const [folders, setFolders] = useState([]);

  const mainScrollerRef = useRef(null);

  const loadNavData = async () => {
    try {
      const [g, f] = await Promise.allSettled([
        groupService.getAllGroups(),
        folderService.getAllFolders(),
      ]);
      if (g.status === 'fulfilled') setGroups(g.value || []);
      if (f.status === 'fulfilled') setFolders(f.value || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadNavData();

    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    const handleForbidden = (e) => {
      toast.error(e.detail?.message || 'Access restricted. Redirecting to groups.');
      window.location.href = '/groups';
    };
    window.addEventListener('snaply:forbidden', handleForbidden);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('snaply:forbidden', handleForbidden);
    };
  }, [toast]);

  const handleMainScroll = (e) => {
    setHasScrolled(e.currentTarget.scrollTop > 8);
  };

  const handleOpenCreateAlbum = () => {
    if (groups.length === 0) {
      setCreateGroupModalOpen(true);
    } else {
      setCreateAlbumModalOpen(true);
    }
  };

  const handleOpenUploadMedia = () => {
    if (folders.length === 0) {
      handleOpenCreateAlbum();
    } else {
      setUploadModalOpen(true);
    }
  };

  const groupMatch = location.pathname.match(/\/groups\/([0-9a-zA-Z-]+)/);
  const activeGroupId = groupMatch ? groupMatch[1] : (customChatGroupId || (groups[0]?.id || null));
  const activeGroup = groups.find((g) => String(g.id) === String(activeGroupId)) || null;

  useEffect(() => {
    const match = location.pathname.match(/\/groups\/([0-9a-zA-Z-]+)/);
    if (match) {
      setCustomChatGroupId(match[1]);
    }
  }, [location.pathname]);

  const handleOpenGroupChat = (groupId) => {
    if (groupId) {
      setCustomChatGroupId(groupId);
    }
    if (window.innerWidth >= 1280) {
      setChatOpen(true);
    } else {
      setChatDrawerOpen(true);
    }
  };

  const handleToggleChat = (groupId) => {
    if (groupId && typeof groupId !== 'object') {
      setCustomChatGroupId(groupId);
    }
    if (window.innerWidth >= 1280) {
      setChatOpen((prev) => !prev);
    } else {
      setChatDrawerOpen((prev) => !prev);
    }
  };

  return (
    <div className="flex h-screen w-screen bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F8FAFC] overflow-hidden transition-colors duration-200">
      {/* Left Sidebar (Desktop) */}
      <div className="hidden lg:flex shrink-0 w-[256px]">
        <Sidebar
          onCreateGroup={() => setCreateGroupModalOpen(true)}
          onJoinWithCode={() => setJoinModalOpen(true)}
          onOpenChat={handleOpenGroupChat}
        />
      </div>

      {/* Mobile Sidebar Drawer */}
      <MobileNavigation
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onCreateGroup={() => setCreateGroupModalOpen(true)}
        onJoinWithCode={() => setJoinModalOpen(true)}
        onOpenChat={handleOpenGroupChat}
      />

      {/* Center Shell */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden relative">
        <Header
          hasScrolled={hasScrolled}
          onOpenMobile={() => setMobileMenuOpen(true)}
          onOpenCommandPalette={() => setCommandPaletteOpen(true)}
          onCreateAlbum={handleOpenCreateAlbum}
          onCreateGroup={() => setCreateGroupModalOpen(true)}
          onUploadMedia={handleOpenUploadMedia}
          onToggleChat={() => handleToggleChat(activeGroupId)}
          isChatOpen={chatOpen || chatDrawerOpen}
        />

        <main
          ref={mainScrollerRef}
          onScroll={handleMainScroll}
          className="flex-1 overflow-y-auto px-5 sm:px-8 lg:px-10 py-8 relative"
        >
          <div className="max-w-6xl mx-auto">
            <Outlet
              context={{
                scrollerRef: mainScrollerRef,
                onCreateAlbum: handleOpenCreateAlbum,
                onCreateGroup: () => setCreateGroupModalOpen(true),
                onJoinWithCode: () => setJoinModalOpen(true),
                onUploadMedia: handleOpenUploadMedia,
                refreshLayoutData: loadNavData,
                onToggleChat: handleToggleChat,
                onOpenChat: handleOpenGroupChat,
                isChatOpen: chatOpen || chatDrawerOpen,
              }}
            />
          </div>
        </main>
      </div>

      {/* Right Chat Panel (Desktop, collapsible) */}
      {chatOpen && (
        <div className="hidden xl:flex shrink-0 w-[340px] border-l border-[#E2E8F0] dark:border-[#1E293B]">
          <ChatPanel
            isOpen={true}
            onClose={() => setChatOpen(false)}
            activeGroupId={activeGroupId}
            activeGroup={activeGroup}
          />
        </div>
      )}

      {/* Right Chat Drawer (< 1280px) */}
      {chatDrawerOpen && (
        <div className="fixed inset-0 z-50 xl:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-[#0F172A]/40 dark:bg-black/60 backdrop-blur-[2px] transition-opacity"
            onClick={() => setChatDrawerOpen(false)}
          />
          <div className="relative z-10 w-[340px] max-w-[90vw] h-full shadow-xl border-l border-[#E2E8F0] dark:border-[#1E293B]">
            <ChatPanel
              isOpen={true}
              onClose={() => setChatDrawerOpen(false)}
              activeGroupId={activeGroupId}
              activeGroup={activeGroup}
            />
          </div>
        </div>
      )}

      {/* Command Palette */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onCreateAlbum={handleOpenCreateAlbum}
        onCreateGroup={() => setCreateGroupModalOpen(true)}
        onUploadMedia={handleOpenUploadMedia}
        groups={groups}
        albums={folders}
      />

      {/* Modals */}
      <GroupFormModal
        isOpen={createGroupModalOpen}
        onClose={() => setCreateGroupModalOpen(false)}
        onSuccess={() => {
          setCreateGroupModalOpen(false);
          loadNavData();
        }}
      />

      <JoinWithCodeModal
        isOpen={joinModalOpen}
        onClose={() => setJoinModalOpen(false)}
        onSuccess={loadNavData}
      />

      <CreateFolderModal
        isOpen={createAlbumModalOpen}
        onClose={() => setCreateAlbumModalOpen(false)}
        groups={groups}
        onSuccess={() => {
          setCreateAlbumModalOpen(false);
          loadNavData();
        }}
      />

      <UploadPhotoModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        folders={folders}
        onSuccess={() => {
          setUploadModalOpen(false);
          loadNavData();
        }}
      />
    </div>
  );
}
