import React from 'react';
import Sidebar from './Sidebar';
import { X } from 'lucide-react';

export default function MobileNavigation({
  isOpen,
  onClose,
  onCreateGroup,
  onJoinWithCode,
  onOpenChat,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex lg:hidden">
      <div
        className="fixed inset-0 bg-[#0F172A]/40 dark:bg-black/60 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />
      <div className="relative w-[256px] bg-white dark:bg-[#0F172A] h-full z-10 shadow-xl flex flex-col border-r border-[#E2E8F0] dark:border-[#1E293B]">
        <button
          onClick={onClose}
          className="absolute top-3.5 right-3 text-[#64748B] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] p-2 rounded-lg hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] cursor-pointer z-30 transition-colors"
          aria-label="Close menu"
        >
          <X className="w-4 h-4" />
        </button>
        <Sidebar
          onCloseMobile={onClose}
          onCreateGroup={onCreateGroup}
          onJoinWithCode={onJoinWithCode}
          onOpenChat={onOpenChat}
        />
      </div>
    </div>
  );
}
