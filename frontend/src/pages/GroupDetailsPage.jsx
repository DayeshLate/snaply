import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams, useOutletContext } from 'react-router-dom';
import {
  Users,
  FolderLock,
  Image as ImageIcon,
  MessageSquare,
  UserPlus,
  Settings,
  Copy,
  Check,
  Plus,
  Upload,
  Trash2,
  Calendar,
} from 'lucide-react';
import { groupService } from '../services/groupService';
import { folderService } from '../services/folderService';
import { mediaService } from '../services/mediaService';
import { messageService } from '../services/messageService';
import { joinRequestService } from '../services/joinRequestService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ROLES } from '../constants/theme';
import { formatDate } from '../utils/formatters';

import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import ErrorState from '../components/common/ErrorState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import MemberList from '../components/groups/MemberList';
import AddMemberModal from '../components/groups/AddMemberModal';
import JoinRequestCard from '../components/groups/JoinRequestCard';
import AlbumGrid from '../components/albums/AlbumGrid';
import PhotoGrid from '../components/albums/PhotoGrid';
import PhotoViewer from '../components/albums/PhotoViewer';
import UploadPhotoModal from '../components/albums/UploadPhotoModal';
import CreateFolderModal from '../components/albums/CreateFolderModal';
import EditMediaModal from '../components/albums/EditMediaModal';
import DragDropZoneOverlay from '../components/common/DragDropZoneOverlay';
import InviteModal from '../components/groups/InviteModal';

import ChatHeader from '../components/chat/ChatHeader';
import MessageList from '../components/chat/MessageList';
import MessageComposer from '../components/chat/MessageComposer';

export default function GroupDetailsPage() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'albums';
  const folderParam = searchParams.get('folderId');

  const { user } = useAuth();
  const { success, error: showError } = useToast();
  const { onToggleChat, isChatOpen } = useOutletContext() || {};

  const [group, setGroup] = useState(null);
  const [groupMedia, setGroupMedia] = useState([]);
  const [messages, setMessages] = useState([]);
  const [joinRequests, setJoinRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [copied, setCopied] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [createAlbumModalOpen, setCreateAlbumModalOpen] = useState(false);
  const [addMemberModalOpen, setAddMemberModalOpen] = useState(false);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [selectedFolderForUpload, setSelectedFolderForUpload] = useState(
    folderParam ? Number(folderParam) : null
  );
  const [droppedFiles, setDroppedFiles] = useState([]);

  // Sync selected folder from URL params
  useEffect(() => {
    const fId = searchParams.get('folderId');
    if (fId) {
      setSelectedFolderForUpload(Number(fId));
    }
  }, [searchParams]);

  // Load media directly for selected folder whenever it changes
  useEffect(() => {
    if (selectedFolderForUpload) {
      mediaService
        .getAllMediaByFolder(selectedFolderForUpload)
        .then((folderMedia) => {
          if (folderMedia && Array.isArray(folderMedia)) {
            setGroupMedia((prev) => {
              const existingIds = new Set(prev.map((m) => m.id));
              const newItems = folderMedia.filter((m) => !existingIds.has(m.id));
              return [...prev, ...newItems];
            });
          }
        })
        .catch(() => {});
    }
  }, [selectedFolderForUpload]);

  const handlePageDrop = (files) => {
    if (!files || files.length === 0) return;
    setDroppedFiles(files);
    setUploadModalOpen(true);
  };

  // Photo viewer state
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);
  const [photoToEdit, setPhotoToEdit] = useState(null);

  // Delete dialogs
  const [deleteGroupOpen, setDeleteGroupOpen] = useState(false);
  const [deleteActionLoading, setDeleteActionLoading] = useState(false);
  const [albumToDelete, setAlbumToDelete] = useState(null);
  const [photoToDelete, setPhotoToDelete] = useState(null);

  const loadGroupDetails = useCallback(async () => {
    try {
      const data = await groupService.getGroupById(groupId);
      setGroup(data);

      // Load group media
      try {
        const media = await mediaService.getAllMediaByGroup(groupId);
        setGroupMedia(media || []);
      } catch (err) {
        console.warn('Failed to load media by group, attempting folder fallback:', err);
        const folders = data?.folderDTOs || data?.folders || [];
        if (folders.length > 0) {
          const folderPromises = folders.map((f) =>
            mediaService.getAllMediaByFolder(f.id).catch(() => [])
          );
          const results = await Promise.all(folderPromises);
          setGroupMedia(results.flat());
        }
      }

      // Load messages
      try {
        const msgs = await messageService.getGroupMessages(groupId);
        setMessages(msgs || []);
      } catch {
        // ignore
      }
    } catch (err) {
      setError(err.message || 'Failed to load group details');
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    loadGroupDetails();
  }, [loadGroupDetails]);

  // Real-time Chat Polling when on chat tab
  useEffect(() => {
    if (activeTab !== 'chat') return;
    const interval = setInterval(async () => {
      try {
        const msgs = await messageService.getGroupMessages(groupId);
        setMessages(msgs || []);
      } catch {
        // ignore
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [activeTab, groupId]);

  // Load join requests if owner/admin
  useEffect(() => {
    const loadRequests = async () => {
      try {
        const reqs = await joinRequestService.getRequestsByGroup(groupId);
        setJoinRequests(reqs?.filter((r) => !r.status || r.status === 'PENDING') || []);
      } catch {
        // ignore
      }
    };
    if (groupId) {
      loadRequests();
    }
  }, [activeTab, groupId]);

  // Current user's membership and role in this group
  const currentMember = group?.groupMembers?.find(
    (m) =>
      m.userId === user?.id ||
      m.user?.id === user?.id ||
      (m.userEmail && user?.email && m.userEmail.toLowerCase() === user.email.toLowerCase()) ||
      (m.user?.email && user?.email && m.user.email.toLowerCase() === user.email.toLowerCase())
  );
  const isOwner =
    group?.ownerId === user?.id ||
    (group?.ownerEmail && user?.email && group.ownerEmail.toLowerCase() === user.email.toLowerCase()) ||
    group?.user?.id === user?.id ||
    currentMember?.role === ROLES.OWNER;
  const isGroupAdmin = isOwner || currentMember?.role === ROLES.ADMIN;
  const canUpload = isOwner || isGroupAdmin || (currentMember ? (currentMember.isAccepted ?? true) : true);

  const allGroupFolders = group?.folderDTOs || group?.folders || [];

  const handleOpenUpload = (specificFolderId) => {
    if (specificFolderId) {
      setSelectedFolderForUpload(specificFolderId);
    }
    if (allGroupFolders.length === 0) {
      showError('Please create an album first before uploading photos!');
      setCreateAlbumModalOpen(true);
      return;
    }
    setUploadModalOpen(true);
  };

  const handleCopyInvite = () => {
    if (group?.inviteCode) {
      const inviteUrl = `${window.location.origin}/invite/${group.inviteCode}`;
      navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      success('Invite link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSendMessage = async ({ message, mediaId }) => {
    try {
      const sent = await messageService.sendMessage(groupId, { message, mediaId });
      setMessages((prev) => [...prev, sent]);
    } catch (err) {
      showError(err.message || 'Failed to send message');
    }
  };

  const handleDeleteMessage = async (messageId) => {
    try {
      await messageService.deleteMessage(messageId);
      setMessages((prev) => prev.filter((m) => m.id !== messageId));
      success('Message deleted');
    } catch (err) {
      showError(err.message || 'Failed to delete message');
    }
  };

  const handleAcceptRequest = async (requestId) => {
    try {
      await joinRequestService.acceptRequest(requestId);
      success('Join request accepted! Member added to group.');
      setJoinRequests((prev) => prev.filter((r) => r.id !== requestId));
      loadGroupDetails();
    } catch (err) {
      showError(err.message || 'Failed to accept request');
    }
  };

  const handleRejectRequest = async (requestId) => {
    try {
      await joinRequestService.rejectRequest(requestId);
      success('Join request rejected');
      setJoinRequests((prev) => prev.filter((r) => r.id !== requestId));
    } catch (err) {
      showError(err.message || 'Failed to reject request');
    }
  };

  const handleDeleteGroup = async () => {
    setDeleteActionLoading(true);
    try {
      await groupService.deleteGroup(groupId);
      success('Group deleted successfully');
      navigate('/groups');
    } catch (err) {
      showError(err.message || 'Failed to delete group');
    } finally {
      setDeleteActionLoading(false);
    }
  };

  const handleDeleteAlbum = async () => {
    if (!albumToDelete) return;
    setDeleteActionLoading(true);
    try {
      if (isOwner) {
        await folderService.deleteFolderByOwner(groupId, albumToDelete.id);
      } else {
        await folderService.deleteFolder(albumToDelete.id);
      }
      success('Album deleted successfully');
      setAlbumToDelete(null);
      if (selectedFolderForUpload === albumToDelete.id) {
        setSelectedFolderForUpload(null);
        setSearchParams({ tab: 'albums' });
      }
      loadGroupDetails();
    } catch (err) {
      showError(err.message || 'Failed to delete album');
    } finally {
      setDeleteActionLoading(false);
    }
  };

  const handleDeletePhoto = async () => {
    if (!photoToDelete) return;
    setDeleteActionLoading(true);
    try {
      await mediaService.deleteMedia(photoToDelete.id);
      success('Photo deleted successfully');
      setGroupMedia((prev) => prev.filter((m) => m.id !== photoToDelete.id));
      setPhotoToDelete(null);
      setViewerOpen(false);
      loadGroupDetails();
    } catch (err) {
      showError(err.message || 'Failed to delete photo');
    } finally {
      setDeleteActionLoading(false);
    }
  };

  const handleDownloadPhoto = (photo) => {
    window.open(mediaService.getDownloadUrl(photo.id), '_blank');
  };

  if (loading) return <Loader text="Loading group workspace..." className="py-24" />;
  if (error || !group) return <ErrorState message={error || 'Group not found'} onRetry={loadGroupDetails} />;

  const targetUploadFolderId = selectedFolderForUpload || allGroupFolders[0]?.id;
  const selectedFolder = allGroupFolders.find(
    (f) => Number(f.id) === Number(selectedFolderForUpload)
  );
  const filteredPhotos = selectedFolderForUpload
    ? groupMedia.filter(
        (m) =>
          Number(m.folderId) === Number(selectedFolderForUpload) ||
          Number(m.folder?.id) === Number(selectedFolderForUpload) ||
          String(m.folderId) === String(selectedFolderForUpload) ||
          String(m.folder?.id) === String(selectedFolderForUpload)
      )
    : groupMedia;

  // Active tab fallback: non-owners cannot be on settings
  const currentTab = (activeTab === 'settings' && !isOwner) ? 'albums' : activeTab;

  return (
    <div className="space-y-8 pb-12">
      {/* Group Header */}
      <div className="border-b border-[#E2E8F0] dark:border-[#1E293B] pb-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="space-y-2.5">
            <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#64748B] dark:text-[#64748B]">
              {isOwner ? 'Owner' : isGroupAdmin ? 'Admin' : 'Member'} · {group.groupMembers?.length || 1} members · Created {formatDate(group.createdAt)}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#0F172A] dark:text-[#F8FAFC] tracking-[-0.025em] leading-tight">
              {group.name}
            </h1>
            <p className="text-[14.5px] text-[#475569] dark:text-[#94A3B8] max-w-2xl leading-relaxed">
              {group.description || 'Private shared photo archive.'}
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <button
              onClick={() => setInviteModalOpen(true)}
              className="px-4 py-2 rounded-md bg-[#0F172A] dark:bg-[#F8FAFC] hover:opacity-90 text-[#F8FAFC] dark:text-[#0F172A] text-[13px] font-medium transition-opacity flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Invite</span>
            </button>

            {isGroupAdmin && (
              <button
                onClick={() => setAddMemberModalOpen(true)}
                className="px-3.5 py-2 rounded-md bg-white dark:bg-[#111827] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                Add member
              </button>
            )}

            {canUpload && (
              <button
                onClick={() => handleOpenUpload(selectedFolderForUpload)}
                className="px-3.5 py-2 rounded-md bg-white dark:bg-[#111827] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] text-[13px] font-medium transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload</span>
              </button>
            )}

            {onToggleChat && (
              <button
                onClick={() => onToggleChat(groupId)}
                className={`px-3.5 py-2 rounded-md border text-[13px] font-medium transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                  isChatOpen
                    ? 'bg-[#F1F5F9] dark:bg-[#1E293B] border-[#0F172A]/25 dark:border-[#F8FAFC]/25 text-[#0F172A] dark:text-[#F8FAFC]'
                    : 'bg-white dark:bg-[#111827] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] border-[#E2E8F0] dark:border-[#1E293B] text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{isChatOpen ? 'Close chat' : 'Chat'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Underline Tabs */}
        <div className="flex items-center gap-6 pt-2 -mb-[25px] overflow-x-auto">
          {[
            { id: 'albums', label: 'Albums', icon: FolderLock, count: group.folderDTOs?.length },
            { id: 'members', label: 'Members', icon: Users, count: group.groupMembers?.length },
            ...(isOwner ? [{ id: 'settings', label: 'Settings', icon: Settings }] : []),
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id || (tab.id === 'albums' && currentTab === 'photos');
            return (
              <button
                key={tab.id}
                onClick={() => {
                  if (tab.id === 'albums') setSelectedFolderForUpload(null);
                  setSearchParams({ tab: tab.id });
                }}
                className={`flex items-center gap-2 pb-3 text-[13.5px] border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'border-[#0F172A] dark:border-[#F8FAFC] text-[#0F172A] dark:text-[#F8FAFC] font-medium'
                    : 'border-transparent text-[#64748B] dark:text-[#64748B] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && (
                  <span className="font-mono text-[11px] tabular-nums text-[#64748B] dark:text-[#64748B]">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. ALBUMS TAB */}
      {(currentTab === 'albums' || currentTab === 'photos') && (
        <div className="space-y-6">
          {selectedFolder ? (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      setSelectedFolderForUpload(null);
                      setSearchParams({ tab: 'albums' });
                    }}
                    className="px-3 py-1.5 rounded-md bg-white dark:bg-[#111827] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#1E293B] text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] text-[12.5px] font-medium transition-colors cursor-pointer"
                  >
                    ← All albums
                  </button>
                  <div>
                    <h3 className="font-display text-xl font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                      {selectedFolder.name}
                    </h3>
                    <p className="text-[12px] text-[#64748B] dark:text-[#64748B] tabular-nums">
                      {filteredPhotos.length} item{filteredPhotos.length === 1 ? '' : 's'}
                    </p>
                  </div>
                </div>

                {canUpload && (
                  <button
                    onClick={() => handleOpenUpload(selectedFolder.id)}
                    className="px-3.5 py-2 rounded-md bg-[#0F172A] dark:bg-[#F8FAFC] hover:opacity-90 text-[#F8FAFC] dark:text-[#0F172A] text-[13px] font-medium transition-opacity flex items-center gap-2 cursor-pointer self-start sm:self-auto"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload to album</span>
                  </button>
                )}
              </div>

              {filteredPhotos.length === 0 ? (
                <div className="p-16 bg-[#F1F5F9]/40 dark:bg-[#111827]/50 border border-dashed border-[#E2E8F0] dark:border-[#1E293B] rounded-lg text-center space-y-3">
                  <ImageIcon className="w-8 h-8 text-[#64748B] mx-auto" strokeWidth={1.5} />
                  <p className="text-[14px] font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                    No photos in this album yet
                  </p>
                  <p className="text-[13px] text-[#64748B] dark:text-[#64748B]">
                    Upload the first photo or video to begin sharing.
                  </p>
                  {canUpload && (
                    <button
                      onClick={() => handleOpenUpload(selectedFolder.id)}
                      className="px-4 py-2 rounded-md bg-[#0F172A] dark:bg-[#F8FAFC] text-[#F8FAFC] dark:text-[#0F172A] text-[13px] font-medium inline-flex items-center gap-2 cursor-pointer hover:opacity-90 transition-opacity"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload media</span>
                    </button>
                  )}
                </div>
              ) : (
                <PhotoGrid
                  photos={filteredPhotos}
                  onViewPhoto={(photo, idx) => {
                    setViewerIndex(idx);
                    setViewerOpen(true);
                  }}
                  onDownloadPhoto={handleDownloadPhoto}
                  onDeletePhoto={(photo) => setPhotoToDelete(photo)}
                  onEditPhoto={(photo) => setPhotoToEdit(photo)}
                  canDelete={isGroupAdmin}
                />
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                    Albums
                  </h3>
                  <p className="text-[13px] text-[#64748B] dark:text-[#64748B] mt-0.5">
                    Organize group photos into shared folders.
                  </p>
                </div>
                {canUpload && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenUpload()}
                      className="px-3.5 py-2 rounded-md bg-white dark:bg-[#111827] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] text-[13px] font-medium transition-colors flex items-center gap-2 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload</span>
                    </button>
                    <button
                      onClick={() => setCreateAlbumModalOpen(true)}
                      className="px-3.5 py-2 rounded-md bg-[#0F172A] dark:bg-[#F8FAFC] hover:opacity-90 text-[#F8FAFC] dark:text-[#0F172A] text-[13px] font-medium transition-opacity flex items-center gap-2 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>New album</span>
                    </button>
                  </div>
                )}
              </div>

              {allGroupFolders.length === 0 ? (
                <div className="p-12 bg-[#F1F5F9]/40 dark:bg-[#111827]/50 border border-dashed border-[#E2E8F0] dark:border-[#1E293B] rounded-lg text-center space-y-3">
                  <p className="text-[14px] font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                    No albums in this group yet
                  </p>
                  {canUpload && (
                    <button
                      onClick={() => setCreateAlbumModalOpen(true)}
                      className="px-4 py-2 rounded-md bg-[#0F172A] dark:bg-[#F8FAFC] text-[#F8FAFC] dark:text-[#0F172A] text-[13px] font-medium inline-flex items-center gap-2 cursor-pointer hover:opacity-90 transition-opacity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Create first album</span>
                    </button>
                  )}
                </div>
              ) : (
                <AlbumGrid
                  albums={allGroupFolders}
                  onSelectAlbum={(album) => {
                    setSelectedFolderForUpload(album.id);
                    setSearchParams({ tab: 'albums', folderId: album.id });
                  }}
                  onDeleteAlbum={(album) => setAlbumToDelete(album)}
                  canDelete={isGroupAdmin}
                />
              )}
            </div>
          )}
        </div>
      )}

      {/* 2. MEMBERS TAB */}
      {currentTab === 'members' && (
        <div className="space-y-6">
          {isGroupAdmin && joinRequests.length > 0 && (
            <div className="rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111827] p-5 space-y-4">
              <div className="flex items-baseline justify-between">
                <div>
                  <h4 className="font-display text-lg font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                    Pending requests
                  </h4>
                  <p className="text-[12.5px] text-[#64748B] dark:text-[#64748B] mt-0.5">
                    Review people asking to join this group.
                  </p>
                </div>
                <span className="font-mono text-[12px] tabular-nums text-[#64748B] dark:text-[#64748B]">
                  {joinRequests.length} pending
                </span>
              </div>

              <div className="space-y-3">
                {joinRequests.map((req) => (
                  <JoinRequestCard
                    key={req.id}
                    request={req}
                    onAccept={handleAcceptRequest}
                    onReject={handleRejectRequest}
                  />
                ))}
              </div>
            </div>
          )}

          <MemberList
            groupId={groupId}
            members={group.groupMembers || []}
            currentUserRole={isOwner ? ROLES.OWNER : currentMember?.role}
            currentUserId={user?.id}
            onMembersChanged={() => loadGroupDetails()}
          />
        </div>
      )}

      {/* 3. SETTINGS TAB (Owner Only) */}
      {currentTab === 'settings' && isOwner && (
        <div className="rounded-lg bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] p-6 sm:p-8 space-y-6">
          <div>
            <h3 className="font-display text-xl font-medium text-[#0F172A] dark:text-[#F8FAFC]">
              Group settings
            </h3>
            <p className="text-[13px] text-[#64748B] dark:text-[#64748B] mt-0.5">
              Permanent administrative actions for this group.
            </p>
          </div>

          <div className="p-5 rounded-lg bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="text-[14px] font-medium text-rose-800 dark:text-rose-400">
                Delete group
              </h4>
              <p className="text-[12.5px] text-rose-700/80 dark:text-rose-300/70 mt-1 max-w-xl leading-relaxed">
                Permanently delete this group, its albums, and associated media references. This cannot be undone.
              </p>
            </div>
            <button
              onClick={() => setDeleteGroupOpen(true)}
              className="px-3.5 py-2 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-[13px] font-medium transition-colors flex items-center gap-2 cursor-pointer shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete group</span>
            </button>
          </div>
        </div>
      )}

      {/* Full-screen Photo Viewer */}
      <PhotoViewer
        isOpen={viewerOpen}
        onClose={() => setViewerOpen(false)}
        photos={activeTab === 'photos' ? filteredPhotos : groupMedia}
        currentIndex={viewerIndex}
        onNavigate={setViewerIndex}
        onDownload={handleDownloadPhoto}
        onDelete={(photo) => setPhotoToDelete(photo)}
        onEdit={(photo) => setPhotoToEdit(photo)}
        canDelete={isGroupAdmin}
      />

      {/* Edit Media Modal */}
      {photoToEdit && (
        <EditMediaModal
          isOpen={!!photoToEdit}
          onClose={() => setPhotoToEdit(null)}
          photo={photoToEdit}
          folders={allGroupFolders}
          onSuccess={() => {
            setPhotoToEdit(null);
            loadGroupDetails();
          }}
        />
      )}

      {/* Page-level Drag and Drop Overlay */}
      <DragDropZoneOverlay
        onFilesDropped={handlePageDrop}
        title={`Drop media into ${group?.name || 'this group'}`}
        subtitle="Release to upload photos and videos to this album"
      />

      {/* Upload Photo Modal */}
      <UploadPhotoModal
        isOpen={uploadModalOpen}
        onClose={() => {
          setUploadModalOpen(false);
          setDroppedFiles([]);
        }}
        folderId={targetUploadFolderId}
        folders={allGroupFolders}
        initialFiles={droppedFiles}
        onSuccess={() => {
          setDroppedFiles([]);
          loadGroupDetails();
        }}
      />

      {/* Create Album Modal */}
      <CreateFolderModal
        isOpen={createAlbumModalOpen}
        onClose={() => setCreateAlbumModalOpen(false)}
        groupId={groupId}
        onSuccess={() => loadGroupDetails()}
      />

      {/* Invite Modal */}
      <InviteModal
        isOpen={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        group={group}
      />

      {/* Add Member Modal */}
      <AddMemberModal
        isOpen={addMemberModalOpen}
        onClose={() => setAddMemberModalOpen(false)}
        groupId={groupId}
        isOwner={isOwner}
        onMemberAdded={() => loadGroupDetails()}
      />

      {/* Confirm Delete Group */}
      <ConfirmDialog
        isOpen={deleteGroupOpen}
        onClose={() => setDeleteGroupOpen(false)}
        onConfirm={handleDeleteGroup}
        loading={deleteActionLoading}
        title="Delete Group"
        message="Are you sure you want to delete this group? All shared albums and conversations will be removed."
        confirmText="Delete Permanently"
        isDanger={true}
      />

      {/* Confirm Delete Album */}
      <ConfirmDialog
        isOpen={!!albumToDelete}
        onClose={() => setAlbumToDelete(null)}
        onConfirm={handleDeleteAlbum}
        loading={deleteActionLoading}
        title="Delete Album"
        message={`Are you sure you want to delete "${albumToDelete?.name}"? Any photos inside will also be deleted.`}
        confirmText="Delete Album"
        isDanger={true}
      />

      {/* Confirm Delete Photo */}
      <ConfirmDialog
        isOpen={!!photoToDelete}
        onClose={() => setPhotoToDelete(null)}
        onConfirm={handleDeletePhoto}
        loading={deleteActionLoading}
        title="Delete Photo"
        message="Are you sure you want to delete this photo from the group and Google Drive?"
        confirmText="Delete Photo"
        isDanger={true}
      />
    </div>
  );
}
