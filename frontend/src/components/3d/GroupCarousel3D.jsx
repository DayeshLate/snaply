import React from 'react';
import { ArrowRight, Plus, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getInitials } from '../../utils/formatters';

export default function GroupCarousel3D({
  groups = [],
  onCreateGroup,
  onOpenChat,
}) {
  const navigate = useNavigate();

  return (
    <div className="space-y-4">
      {/* Section Header */}
      <div className="flex items-end justify-between border-b border-[#E2E8F0] dark:border-[#1E293B] pb-3">
        <div className="flex items-baseline gap-2.5">
          <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-[#0F172A] dark:text-[#F8FAFC]">
            Your Groups
          </h2>
          <span className="text-[12px] font-mono tabular-nums text-[#64748B] dark:text-[#64748B]">
            {groups.length}
          </span>
        </div>

        <button
          onClick={() => navigate('/groups')}
          className="text-[13px] text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] flex items-center gap-1 transition-colors cursor-pointer"
        >
          <span>View all</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Clean Editorial Group Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {groups.map((group, idx) => {
          const memberCount = group.groupMembers?.length || 1;
          const albumCount = group.folderDTOs?.length || group.folders?.length || 0;

          return (
            <div
              key={group.id || idx}
              onClick={() => navigate(`/groups/${group.id}`)}
              className="rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111827] p-5 flex flex-col justify-between gap-6 cursor-pointer group hover:border-[#0F172A]/30 dark:hover:border-[#F8FAFC]/30 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded-md bg-[#F1F5F9] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] flex items-center justify-center font-medium text-[11px]">
                    {getInitials(group.name)}
                  </span>

                  {onOpenChat && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenChat(group.id);
                      }}
                      className="p-1.5 rounded-md text-[#64748B] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] transition-colors cursor-pointer"
                      title={`Open ${group.name} chat`}
                      aria-label={`Open ${group.name} chat`}
                    >
                      <MessageSquare className="w-4 h-4" strokeWidth={1.75} />
                    </button>
                  )}
                </div>

                <div>
                  <h3 className="font-display text-lg font-medium tracking-[-0.015em] text-[#0F172A] dark:text-[#F8FAFC] truncate">
                    {group.name}
                  </h3>
                  <p className="text-[13px] text-[#475569] dark:text-[#94A3B8] line-clamp-2 mt-1 leading-relaxed">
                    {group.description || 'Private shared photo archive.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3.5 border-t border-[#E2E8F0] dark:border-[#1E293B] text-[12px]">
                <span className="font-mono tabular-nums text-[#64748B] dark:text-[#64748B]">
                  {memberCount} {memberCount === 1 ? 'member' : 'members'} · {albumCount} {albumCount === 1 ? 'album' : 'albums'}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#64748B] group-hover:text-[#0F172A] dark:group-hover:text-[#F8FAFC] group-hover:translate-x-0.5 transition-all" />
              </div>
            </div>
          );
        })}

        {/* Create Group Card */}
        <button
          type="button"
          onClick={onCreateGroup}
          className="rounded-lg border border-dashed border-[#E2E8F0] dark:border-[#1E293B] bg-transparent hover:bg-[#F1F5F9]/60 dark:hover:bg-[#111827] p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-colors min-h-[176px]"
        >
          <Plus className="w-5 h-5 text-[#64748B] dark:text-[#64748B] mb-2" strokeWidth={1.5} />
          <span className="text-[13.5px] font-medium text-[#0F172A] dark:text-[#F8FAFC]">
            Create a group
          </span>
          <span className="text-[12px] text-[#64748B] dark:text-[#64748B] mt-1">
            Start a private space for friends or family
          </span>
        </button>
      </div>
    </div>
  );
}
