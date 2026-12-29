import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, RefreshCw, FolderPlus } from 'lucide-react';
import { folderService } from '../services/folderService';
import { groupService } from '../services/groupService';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../constants/theme';
import AlbumCard from '../components/albums/AlbumCard';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Modal from '../components/common/Modal';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import ConfirmDialog from '../components/common/ConfirmDialog';

export default function AlbumsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { success, error: showError } = useToast();

  const [albums, setAlbums] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [newAlbumName, setNewAlbumName] = useState('');
  const [creating, setCreating] = useState(false);

  const [albumToDelete, setAlbumToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [fetchedAlbums, fetchedGroups] = await Promise.all([
        folderService.getAllFolders().catch(() => []),
        groupService.getAllGroups().catch(() => []),
      ]);

      const groupFolderMap = {};
      fetchedGroups.forEach((g) => {
        const groupFolders = g.folderDTOs || g.folders || [];
        if (Array.isArray(groupFolders)) {
          groupFolders.forEach((f) => {
            groupFolderMap[f.id] = g;
          });
        }
      });

      const enrichedAlbums = (fetchedAlbums || []).map((album) => {
        const matchingGroup =
          groupFolderMap[album.id] || fetchedGroups.find((g) => g.id === album.groupId);
        return {
          ...album,
          groupId: album.groupId || matchingGroup?.id,
          group:
            matchingGroup || (album.groupName ? { id: album.groupId, name: album.groupName } : null),
        };
      });

      setAlbums(enrichedAlbums);
      setGroups(fetchedGroups || []);
      if (fetchedGroups && fetchedGroups.length > 0 && !selectedGroupId) {
        setSelectedGroupId(fetchedGroups[0].id.toString());
      }
    } catch (err) {
      showError(err.message || 'Failed to load albums');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredAlbums = useMemo(() => {
    if (!searchQuery.trim()) return albums;
    const q = searchQuery.toLowerCase();
    return albums.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        (a.group?.name && a.group.name.toLowerCase().includes(q))
    );
  }, [albums, searchQuery]);

  const handleCreateAlbum = async (e) => {
    e.preventDefault();
    if (!selectedGroupId) {
      showError('Please select a group first');
      return;
    }
    if (!newAlbumName.trim()) {
      showError('Album name is required');
      return;
    }

    setCreating(true);
    try {
      await folderService.addFolder(selectedGroupId, newAlbumName.trim());
      success(`Album "${newAlbumName}" created.`);
      setNewAlbumName('');
      setIsCreateOpen(false);
      fetchData();
    } catch (err) {
      showError(err.message || 'Failed to create album');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteAlbum = async () => {
    if (!albumToDelete) return;
    setDeleting(true);
    try {
      const gId = albumToDelete.group?.id;
      if (!gId) throw new Error('Group ID not found for this album');
      await folderService.deleteFolderByOwner(gId, albumToDelete.id);
      success('Album deleted.');
      setAlbumToDelete(null);
      fetchData();
    } catch (err) {
      showError(err.message || 'Failed to delete album');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2E8F0] dark:border-[#1E293B] pb-6">
        <div>
          <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#64748B] dark:text-[#64748B]">
            Collections
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-[#0F172A] dark:text-[#F8FAFC] mt-1">
            Albums
          </h1>
          <p className="text-[14px] text-[#475569] dark:text-[#94A3B8] mt-1.5">
            Shared folders organized across all of your groups.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" onClick={fetchData} title="Refresh">
            <RefreshCw className="w-4 h-4" />
          </Button>
          {groups.length > 0 && (
            <Button onClick={() => setIsCreateOpen(true)} variant="primary" icon={Plus}>
              New album
            </Button>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="max-w-sm">
        <Input
          placeholder="Search albums..."
          icon={Search}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Content */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <Loader text="Loading albums..." />
        </div>
      ) : filteredAlbums.length === 0 ? (
        <EmptyState
          icon={FolderPlus}
          title={searchQuery ? 'No matching albums' : 'No albums yet'}
          description={
            searchQuery
              ? `No albums found matching "${searchQuery}".`
              : groups.length === 0
                ? 'Join or create a group to start creating photo albums.'
                : 'Create your first album inside any group to start organizing memories.'
          }
          actionText={groups.length === 0 ? 'Go to groups' : 'New album'}
          onAction={
            groups.length === 0 ? () => navigate('/groups') : () => setIsCreateOpen(true)
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredAlbums.map((album) => {
            const targetGroupId = album.groupId || album.group?.id;
            const isGroupOwnerOrAdmin =
              album.group?.user?.id === user?.id ||
              album.group?.role === ROLES.OWNER ||
              album.group?.role === ROLES.ADMIN;

            return (
              <AlbumCard
                key={album.id}
                album={album}
                onClick={() => {
                  if (targetGroupId) {
                    navigate(`/groups/${targetGroupId}?tab=albums&folderId=${album.id}`);
                  }
                }}
                canDelete={isGroupOwnerOrAdmin && !!targetGroupId}
                onDelete={(alb) => setAlbumToDelete(alb)}
              />
            );
          })}
        </div>
      )}

      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="New album"
        description="Choose a group and name your shared album."
      >
        <form onSubmit={handleCreateAlbum} className="space-y-4">
          <div>
            <label className="block text-[12px] font-medium uppercase tracking-[0.06em] text-[#64748B] dark:text-[#64748B] mb-1.5">
              Group
            </label>
            <select
              value={selectedGroupId}
              onChange={(e) => setSelectedGroupId(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] rounded-md text-[14px] text-[#0F172A] dark:text-[#F8FAFC] focus:outline-none focus:border-[#0F172A] dark:focus:border-[#F8FAFC]"
              required
            >
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Album Name"
            placeholder="e.g. Summer Coast, Alpine Hike..."
            value={newAlbumName}
            onChange={(e) => setNewAlbumName(e.target.value)}
            required
            autoFocus
          />

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#E2E8F0] dark:border-[#1E293B]">
            <Button
              variant="outline"
              type="button"
              onClick={() => setIsCreateOpen(false)}
              disabled={creating}
            >
              Cancel
            </Button>
            <Button type="submit" loading={creating} variant="primary">
              Create album
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!albumToDelete}
        onClose={() => setAlbumToDelete(null)}
        onConfirm={handleDeleteAlbum}
        loading={deleting}
        title="Delete album"
        message={`Are you sure you want to delete "${albumToDelete?.name}"? All photos inside will be removed.`}
        confirmText="Delete album"
        danger
      />
    </div>
  );
}
