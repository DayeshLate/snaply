import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, Check, MessageSquare, ArrowRight } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { getInitials } from '../../utils/formatters';

export default function GroupCard({ group, currentUserId, onOpenChat }) {
  const navigate = useNavigate();
  const { success } = useToast();
  const [copied, setCopied] = useState(false);

  const memberCount = group.groupMembers?.length || 1;
  const folderCount = group.folderDTOs?.length || group.folders?.length || 0;
  const isOwner = group.user?.id === currentUserId || group.ownerId === currentUserId;

  const handleCopyInvite = (e) => {
    e.stopPropagation();
    if (group.inviteCode) {
      const inviteUrl = `${window.location.origin}/invite/${group.inviteCode}`;
      navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      success('Invite link copied.');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <article
      onClick={() => navigate(`/groups/${group.id}`)}
      className="bg-white dark:bg-[#111827] rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#0F172A]/30 dark:hover:border-[#F8FAFC]/30 transition-colors cursor-pointer p-5 flex flex-col justify-between gap-6 group"
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-md bg-[#F1F5F9] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] flex items-center justify-center font-medium text-[12px] shrink-0">
              {getInitials(group.name)}
            </span>
            <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#64748B] dark:text-[#64748B]">
              {isOwner ? 'Owner' : 'Member'}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {onOpenChat && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenChat(group.id);
                }}
                title="Open group chat"
                aria-label={`Open ${group.name} chat`}
                className="p-1.5 rounded-md text-[#64748B] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] transition-colors cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" strokeWidth={1.6} />
              </button>
            )}
            {group.inviteCode && (
              <button
                type="button"
                onClick={handleCopyInvite}
                title="Copy invite link"
                aria-label={`Copy ${group.name} invite link`}
                className="p-1.5 rounded-md text-[#64748B] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" strokeWidth={1.6} />}
              </button>
            )}
          </div>
        </div>

        <div>
          <h4 className="font-display text-xl font-medium tracking-[-0.015em] text-[#0F172A] dark:text-[#F8FAFC] truncate">
            {group.name}
          </h4>
          <p className="text-[13px] text-[#475569] dark:text-[#94A3B8] line-clamp-2 mt-1 leading-relaxed min-h-[40px]">
            {group.description || 'Private shared photo archive.'}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-3.5 border-t border-[#E2E8F0] dark:border-[#1E293B] text-[12px]">
        <span className="font-mono tabular-nums text-[#64748B] dark:text-[#64748B]">
          {memberCount} {memberCount === 1 ? 'member' : 'members'} · {folderCount} {folderCount === 1 ? 'album' : 'albums'}
        </span>
        <ArrowRight className="w-3.5 h-3.5 text-[#64748B] group-hover:text-[#0F172A] dark:group-hover:text-[#F8FAFC] group-hover:translate-x-0.5 transition-all" />
      </div>
    </article>
  );
}
