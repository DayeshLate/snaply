import React, { useState } from 'react';
import { X, Copy, Check, Link as LinkIcon, ShieldCheck } from 'lucide-react';

export default function InviteModal({ isOpen, onClose, group }) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen || !group) return null;

  const inviteCode = group.inviteCode || '';
  const inviteUrl = inviteCode ? `${window.location.origin}/invite/${inviteCode}` : '';

  const handleCopyCode = async () => {
    if (!inviteCode) return;
    try {
      await navigator.clipboard.writeText(inviteCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleCopyLink = async () => {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/40 dark:bg-black/65 backdrop-blur-[2px]"
    >
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative w-full max-w-md rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111827] p-6 shadow-xl space-y-6 z-10">
        <div className="flex items-start justify-between pb-4 border-b border-[#E2E8F0] dark:border-[#1E293B]">
          <div>
            <h3 className="font-display text-xl font-medium text-[#0F172A] dark:text-[#F8FAFC] tracking-[-0.015em]">
              Invite to group
            </h3>
            <p className="text-[13px] text-[#64748B] dark:text-[#64748B] mt-0.5">
              Share access to <span className="text-[#0F172A] dark:text-[#F8FAFC] font-medium">{group.name}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-md text-[#64748B] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Invite Code */}
        <div className="space-y-2">
          <label className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#64748B] dark:text-[#64748B] block">
            Invite Code
          </label>
          <div className="flex items-center gap-2 p-2.5 pl-3.5 rounded-md bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B]">
            <span className="font-mono text-lg font-medium tracking-wider text-[#0F172A] dark:text-[#F8FAFC] flex-1 select-all">
              {inviteCode || <span className="text-[12px] text-[#64748B] font-sans">Unavailable</span>}
            </span>
            <button
              onClick={handleCopyCode}
              disabled={!inviteCode}
              className="px-3 py-1.5 rounded-md bg-[#0F172A] dark:bg-[#F8FAFC] hover:opacity-90 text-[#F8FAFC] dark:text-[#0F172A] text-[12.5px] font-medium transition-opacity flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCode ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* Shareable Link */}
        <div className="space-y-2">
          <label className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#64748B] dark:text-[#64748B] block">
            Invite Link
          </label>
          <div className="flex items-center gap-2 p-2 pl-3 rounded-md bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B]">
            <span className="font-mono text-[12px] text-[#475569] dark:text-[#94A3B8] truncate flex-1">
              {inviteUrl || <span className="font-sans text-[#64748B]">Unavailable</span>}
            </span>
            <button
              onClick={handleCopyLink}
              disabled={!inviteUrl}
              className="px-3 py-1.5 rounded-md bg-white dark:bg-[#111827] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] text-[12.5px] font-medium transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-40 whitespace-nowrap"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5" /> : <LinkIcon className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Copied' : 'Copy link'}</span>
            </button>
          </div>
        </div>

        <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center gap-2 text-[12px] text-[#64748B] dark:text-[#64748B]">
          <ShieldCheck className="w-4 h-4 shrink-0" strokeWidth={1.6} />
          <span>New requests require owner approval before joining.</span>
        </div>
      </div>
    </div>
  );
}
