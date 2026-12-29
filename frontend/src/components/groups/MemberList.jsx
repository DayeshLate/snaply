import React, { useState } from 'react';
import { Trash2, UserPlus } from 'lucide-react';
import { ROLES, ROLE_LABELS } from '../../constants/theme';
import { getInitials, formatDate } from '../../utils/formatters';
import ConfirmDialog from '../common/ConfirmDialog';
import AddMemberModal from './AddMemberModal';
import { useToast } from '../../context/ToastContext';
import { groupService } from '../../services/groupService';

export default function MemberList({
  groupId,
  members = [],
  currentUserRole,
  currentUserId,
  onMembersChanged,
}) {
  const { success, error: showError } = useToast();
  const [selectedMember, setSelectedMember] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const isOwner = currentUserRole === ROLES.OWNER;
  const isOwnerOrAdmin = currentUserRole === ROLES.OWNER || currentUserRole === ROLES.ADMIN;

  const handleRoleChange = async (memberId, newRole) => {
    try {
      await groupService.changeRole(groupId, memberId, newRole);
      success(`Role updated to ${newRole}`);
      if (onMembersChanged) onMembersChanged();
    } catch (err) {
      showError(err.message || 'Failed to update role');
    }
  };

  const handleRemoveMember = async () => {
    if (!selectedMember) return;
    setLoading(true);
    try {
      await groupService.removeMember(groupId, selectedMember.id);
      success('Member removed');
      setConfirmOpen(false);
      setSelectedMember(null);
      if (onMembersChanged) onMembersChanged();
    } catch (err) {
      showError(err.message || 'Failed to remove member');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111827] overflow-hidden">
      <div className="px-5 py-4 border-b border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h4 className="font-display text-lg font-medium text-[#0F172A] dark:text-[#F8FAFC]">
            Members
            <span className="font-mono text-[12px] tabular-nums text-[#64748B] dark:text-[#64748B] ml-2">
              {members.length}
            </span>
          </h4>
          <p className="text-[12.5px] text-[#64748B] dark:text-[#64748B] mt-0.5">
            Manage access and roles for this group.
          </p>
        </div>
        {isOwnerOrAdmin && (
          <button
            onClick={() => setAddMemberOpen(true)}
            className="px-3.5 py-1.5 rounded-md bg-[#0F172A] dark:bg-[#F8FAFC] hover:opacity-90 text-[#F8FAFC] dark:text-[#0F172A] text-[12.5px] font-medium transition-opacity flex items-center gap-1.5 cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add member</span>
          </button>
        )}
      </div>

      <div className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
        {members.map((member) => {
          const memberUser = member.user || {};
          const displayName = member.userName || memberUser.name || 'Member';
          const displayEmail = member.userEmail || memberUser.email || '';
          const isTargetOwner = member.role === ROLES.OWNER;
          const isSelf = (member.userId || memberUser.id) === currentUserId;

          return (
            <div
              key={member.id}
              className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#F1F5F9]/40 dark:hover:bg-[#1E293B]/40 transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-9 h-9 rounded-md bg-[#F1F5F9] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] flex items-center justify-center font-medium text-[11px] shrink-0">
                  {getInitials(displayName)}
                </span>
                <div className="min-w-0">
                  <p className="text-[14px] font-medium text-[#0F172A] dark:text-[#F8FAFC] truncate">
                    {displayName}
                    {isSelf && (
                      <span className="text-[12px] font-normal text-[#64748B] dark:text-[#64748B] ml-1.5">
                        (You)
                      </span>
                    )}
                  </p>
                  <p className="text-[12px] text-[#64748B] dark:text-[#64748B] truncate">
                    {displayEmail} · Joined {formatDate(member.joinedAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {isOwner && !isTargetOwner ? (
                  <select
                    value={member.role}
                    onChange={(e) => handleRoleChange(member.id, e.target.value)}
                    className="text-[12.5px] border border-[#E2E8F0] dark:border-[#1E293B] rounded-md px-2.5 py-1.5 bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F8FAFC] focus:outline-none focus:border-[#0F172A] dark:focus:border-[#F8FAFC] cursor-pointer"
                  >
                    <option value={ROLES.VIEWER}>{ROLE_LABELS[ROLES.VIEWER] || 'Viewer'}</option>
                    <option value={ROLES.EDITOR}>{ROLE_LABELS[ROLES.EDITOR] || 'Editor'}</option>
                    <option value={ROLES.ADMIN}>{ROLE_LABELS[ROLES.ADMIN] || 'Admin'}</option>
                  </select>
                ) : (
                  <span className="text-[12.5px] font-medium text-[#475569] dark:text-[#94A3B8]">
                    {ROLE_LABELS[member.role] || member.role}
                  </span>
                )}

                {isOwnerOrAdmin && !isTargetOwner && !isSelf && (
                  <button
                    onClick={() => {
                      setSelectedMember(member);
                      setConfirmOpen(true);
                    }}
                    title="Remove from group"
                    aria-label={`Remove ${displayName}`}
                    className="p-1.5 text-[#64748B] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-md transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        isOpen={confirmOpen}
        title="Remove member"
        message={`Are you sure you want to remove ${selectedMember?.userName || 'this member'} from the group?`}
        confirmText="Remove"
        onConfirm={handleRemoveMember}
        onClose={() => {
          setConfirmOpen(false);
          setSelectedMember(null);
        }}
        danger
        loading={loading}
      />

      <AddMemberModal
        isOpen={addMemberOpen}
        onClose={() => setAddMemberOpen(false)}
        groupId={groupId}
        onMemberAdded={onMembersChanged}
      />
    </div>
  );
}
