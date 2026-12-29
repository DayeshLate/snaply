import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Plus, Search, Users } from 'lucide-react';
import { groupService } from '../services/groupService';
import { useAuth } from '../context/AuthContext';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import GroupCard from '../components/groups/GroupCard';
import GroupFormModal from '../components/groups/GroupFormModal';
import Skeleton from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';

export default function GroupsPage() {
  const { user } = useAuth();
  const { onOpenChat } = useOutletContext() || {};
  const [groups, setGroups] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const loadGroups = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await groupService.getAllGroups();
      setGroups(data || []);
    } catch (err) {
      setError(err.message || 'Failed to load groups');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGroups();
  }, []);

  const filteredGroups = groups.filter((g) =>
    g.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    g.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2E8F0] dark:border-[#1E293B] pb-6">
        <div>
          <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#64748B] dark:text-[#64748B]">
            Directory
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-[#0F172A] dark:text-[#F8FAFC] mt-1">
            Groups
          </h1>
          <p className="text-[14px] text-[#475569] dark:text-[#94A3B8] mt-1.5">
            Private spaces where your circles organize albums and share original media.
          </p>
        </div>

        <Button icon={Plus} onClick={() => setCreateModalOpen(true)} variant="primary">
          New group
        </Button>
      </div>

      {/* Search */}
      <div className="max-w-sm">
        <Input
          placeholder="Search groups..."
          icon={Search}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <Skeleton className="h-48 w-full rounded-lg" />
          <Skeleton className="h-48 w-full rounded-lg" />
          <Skeleton className="h-48 w-full rounded-lg" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={loadGroups} />
      ) : filteredGroups.length === 0 ? (
        <EmptyState
          icon={Users}
          title={searchQuery ? 'No matching groups' : 'No groups yet'}
          description={
            searchQuery
              ? 'Try adjusting your search criteria.'
              : 'Create your first group to start inviting members and sharing albums.'
          }
          actionText={!searchQuery ? 'Create group' : undefined}
          onAction={!searchQuery ? () => setCreateModalOpen(true) : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredGroups.map((group) => (
            <GroupCard
              key={group.id}
              group={group}
              currentUserId={user?.id}
              onOpenChat={onOpenChat}
            />
          ))}
        </div>
      )}

      <GroupFormModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSuccess={() => loadGroups()}
      />
    </div>
  );
}
