import React from 'react';

export default function ChatHeader({ group, memberCount = 0 }) {
  return (
    <div className="px-5 py-4 bg-white dark:bg-[#111827] border-b border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between">
      <div>
        <h4 className="font-display text-lg font-medium text-[#0F172A] dark:text-[#F8FAFC] tracking-[-0.015em]">
          {group?.name || 'Group'} Chat
        </h4>
        <p className="text-[12px] text-[#64748B] dark:text-[#64748B] mt-0.5 tabular-nums">
          {memberCount} {memberCount === 1 ? 'member' : 'members'} · Private discussion
        </p>
      </div>
    </div>
  );
}
