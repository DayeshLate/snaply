import React from 'react';
import { Upload, Users, MessageSquare, Clock } from 'lucide-react';
import { formatTime } from '../../utils/formatters';

function formatDayLabel(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 3600 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function ActivityTimeline({
  media = [],
  groups = [],
  messages = [],
}) {
  const activities = [];

  media.forEach((m) => {
    activities.push({
      id: `media-${m.id || m.fileName}`,
      type: 'media',
      title: `${m.uploadedByName || m.uploaderName || 'Member'} uploaded "${m.fileName}"`,
      subtext: m.groupName || m.folderName || 'Album archive',
      timestamp: m.createdAt || new Date().toISOString(),
      icon: Upload,
    });
  });

  groups.forEach((g) => {
    activities.push({
      id: `group-${g.id}`,
      type: 'group',
      title: `Created group "${g.name}"`,
      subtext: `${g.groupMembers?.length || 1} members`,
      timestamp: g.createdAt || new Date().toISOString(),
      icon: Users,
    });
  });

  messages.slice(0, 5).forEach((msg) => {
    activities.push({
      id: `msg-${msg.id}`,
      type: 'message',
      title: `${msg.senderName || 'Member'}: "${msg.content}"`,
      subtext: msg.groupName || 'Group chat',
      timestamp: msg.createdAt || new Date().toISOString(),
      icon: MessageSquare,
    });
  });

  activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  const groupedByDay = activities.slice(0, 12).reduce((acc, act) => {
    const day = formatDayLabel(act.timestamp);
    if (!acc[day]) acc[day] = [];
    acc[day].push(act);
    return acc;
  }, {});

  const dayKeys = Object.keys(groupedByDay);

  return (
    <section className="space-y-4">
      <div className="flex items-baseline gap-2.5 border-b border-[#E2E8F0] dark:border-[#1E293B] pb-3">
        <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-[#0F172A] dark:text-[#F8FAFC]">
          Activity
        </h2>
        <span className="text-[12px] font-mono tabular-nums text-[#64748B] dark:text-[#64748B]">
          {activities.length}
        </span>
      </div>

      {dayKeys.length === 0 ? (
        <div className="p-8 rounded-lg border border-dashed border-[#E2E8F0] dark:border-[#1E293B] bg-[#F1F5F9]/40 dark:bg-[#111827]/50 text-center space-y-1.5">
          <Clock className="w-5 h-5 text-[#64748B] mx-auto" strokeWidth={1.5} />
          <p className="text-[13px] font-medium text-[#0F172A] dark:text-[#F8FAFC]">
            No activity yet
          </p>
          <p className="text-[12px] text-[#64748B] dark:text-[#64748B]">
            Upload photos or create a group to see updates here.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {dayKeys.map((day) => (
            <div key={day} className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="text-[12px] font-medium text-[#475569] dark:text-[#94A3B8]">
                  {day}
                </span>
                <div className="h-px bg-[#E2E8F0] dark:bg-[#1E293B] flex-1" />
              </div>

              <div className="rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111827] divide-y divide-[#E2E8F0] dark:divide-[#1E293B] overflow-hidden">
                {groupedByDay[day].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.id}
                      className="px-4 py-3.5 flex items-start gap-3.5 hover:bg-[#F1F5F9]/40 dark:hover:bg-[#1E293B]/40 transition-colors"
                    >
                      <Icon
                        className="w-4 h-4 text-[#64748B] dark:text-[#64748B] shrink-0 mt-0.5"
                        strokeWidth={1.6}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between gap-3">
                          <p className="text-[13.5px] text-[#0F172A] dark:text-[#F8FAFC] truncate">
                            {item.title}
                          </p>
                          <span className="text-[11px] font-mono tabular-nums text-[#64748B] dark:text-[#64748B] shrink-0">
                            {formatTime(item.timestamp)}
                          </span>
                        </div>
                        <p className="text-[12px] text-[#64748B] dark:text-[#64748B] truncate mt-0.5">
                          {item.subtext}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
