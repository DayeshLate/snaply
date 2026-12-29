import React from 'react';
import { Bell } from 'lucide-react';
import { formatRelativeTime } from '../../utils/formatters';

export default function NotificationItem({ notification, onMarkAsRead }) {
  return (
    <div
      onClick={() => !notification.isRead && onMarkAsRead(notification.id)}
      className={`p-4 sm:p-5 rounded-lg border transition-colors cursor-pointer flex items-start gap-3.5 ${
        notification.isRead
          ? 'bg-white dark:bg-[#111827] border-[#E2E8F0] dark:border-[#1E293B] text-[#64748B] dark:text-[#64748B]'
          : 'bg-white dark:bg-[#111827] border-[#1D72C8]/35 dark:border-[#38BDF8]/35 text-[#0F172A] dark:text-[#F8FAFC]'
      }`}
    >
      <Bell
        className={`w-4 h-4 shrink-0 mt-0.5 ${
          notification.isRead
            ? 'text-[#64748B] dark:text-[#64748B]'
            : 'text-[#1D72C8] dark:text-[#38BDF8]'
        }`}
        strokeWidth={1.75}
      />

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-3">
          <h4 className="text-[14px] font-medium truncate text-[#0F172A] dark:text-[#F8FAFC]">
            {notification.title}
          </h4>
          <span className="text-[11px] font-mono tabular-nums text-[#64748B] dark:text-[#64748B] shrink-0">
            {formatRelativeTime(notification.createdAt)}
          </span>
        </div>
        <p className="text-[13px] text-[#475569] dark:text-[#94A3B8] mt-1 leading-relaxed">
          {notification.message}
        </p>
      </div>
    </div>
  );
}
