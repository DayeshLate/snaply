import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FolderLock,
  Image as ImageIcon,
  MessageSquare,
  Bell,
  Settings,
  Plus,
  KeyRound,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { groupService } from '../../services/groupService';
import { notificationService } from '../../services/notificationService';
import { getInitials } from '../../utils/formatters';
import SnaplyLogo from '../common/SnaplyLogo';

export default function Sidebar({
  onCloseMobile,
  onCreateGroup,
  onJoinWithCode,
  onOpenChat,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [groups, setGroups] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      try {
        const [gList, count] = await Promise.allSettled([
          groupService.getAllGroups(),
          notificationService.getUnreadCount(),
        ]);
        if (active) {
          if (gList.status === 'fulfilled') setGroups(gList.value || []);
          if (count.status === 'fulfilled') setUnreadCount(count.value || 0);
        }
      } catch {
        // ignore
      }
    };

    loadData();
    const interval = setInterval(loadData, 20000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const navItems = [
    { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Groups', path: '/groups', icon: Users },
    { name: 'Albums', path: '/albums', icon: FolderLock },
    { name: 'Media Library', path: '/shared', icon: ImageIcon },
    {
      name: 'Notifications',
      path: '/notifications',
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : null,
    },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside className="w-[256px] h-screen bg-white dark:bg-[#0F172A] border-r border-[#E2E8F0] dark:border-[#1E293B] flex flex-col justify-between shrink-0 overflow-hidden transition-colors duration-200">
      {/* Brand */}
      <div className="h-16 px-5 border-b border-[#E2E8F0] dark:border-[#1E293B] flex items-center">
        <NavLink
          to="/dashboard"
          onClick={onCloseMobile}
          className="inline-flex items-center whitespace-nowrap shrink-0"
        >
          <SnaplyLogo size="sm" />
        </NavLink>
      </div>

      {/* Navigation & Groups */}
      <div className="flex-1 overflow-y-auto px-3.5 py-5 space-y-6">
        <nav className="space-y-0.5" aria-label="Primary navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              location.pathname === item.path ||
              (item.path !== '/dashboard' && location.pathname.startsWith(item.path));

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onCloseMobile}
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-[13.5px] transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D72C8] dark:text-[#38BDF8] font-semibold'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B]/60'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive
                        ? 'text-[#1D72C8] dark:text-[#38BDF8]'
                        : 'text-[#64748B] dark:text-[#64748B]'
                    }`}
                    strokeWidth={1.85}
                  />
                  <span>{item.name}</span>
                </span>
                {item.badge != null && (
                  <span className="text-[11px] font-mono tabular-nums text-[#1D72C8] dark:text-[#38BDF8] font-semibold">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="pt-4 border-t border-[#E2E8F0] dark:border-[#1E293B] space-y-1">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B] dark:text-[#64748B]">
            Actions
          </p>
          <button
            onClick={() => {
              if (onCloseMobile) onCloseMobile();
              if (onCreateGroup) onCreateGroup();
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] transition-colors cursor-pointer text-left"
          >
            <Plus className="w-4 h-4 text-[#64748B]" strokeWidth={1.85} />
            <span>New group</span>
          </button>

          <button
            onClick={() => {
              if (onCloseMobile) onCloseMobile();
              if (onJoinWithCode) onJoinWithCode();
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] transition-colors cursor-pointer text-left"
          >
            <KeyRound className="w-4 h-4 text-[#64748B]" strokeWidth={1.85} />
            <span>Join with code</span>
          </button>
        </div>

        {/* Groups List */}
        <div className="pt-4 border-t border-[#E2E8F0] dark:border-[#1E293B] space-y-1.5">
          <div className="flex items-center justify-between px-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
              Your Groups
            </span>
            <span className="text-[11px] font-mono tabular-nums text-[#64748B]">
              {groups.length}
            </span>
          </div>

          <div className="space-y-0.5">
            {groups.length === 0 ? (
              <p className="text-[12px] text-[#64748B] px-3 py-2">
                No groups yet
              </p>
            ) : (
              groups.map((g) => {
                const isCurrent = location.pathname === `/groups/${g.id}`;

                return (
                  <NavLink
                    key={g.id}
                    to={`/groups/${g.id}`}
                    onClick={onCloseMobile}
                    className={`flex items-center justify-between px-3 py-2 rounded-lg text-[13px] transition-colors group ${
                      isCurrent
                        ? 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D72C8] dark:text-[#38BDF8] font-semibold'
                        : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B]/60'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className="w-5 h-5 rounded bg-[#E0F2FE] dark:bg-[#1E293B] border border-[#BAE6FD] dark:border-[#334155] text-[#0369A1] dark:text-[#38BDF8] flex items-center justify-center font-bold text-[9px] shrink-0">
                        {getInitials(g.name)}
                      </span>
                      <span className="truncate">{g.name}</span>
                    </span>

                    {onOpenChat && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          if (onCloseMobile) onCloseMobile();
                          onOpenChat(g.id);
                        }}
                        className="p-1 rounded text-[#64748B] hover:text-[#1D72C8] dark:hover:text-[#38BDF8] hover:bg-[#E2E8F0]/60 dark:hover:bg-[#334155] transition-colors cursor-pointer opacity-0 group-hover:opacity-100 focus:opacity-100"
                        title={`Open ${g.name} chat`}
                        aria-label={`Open ${g.name} chat`}
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </NavLink>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* User Footer */}
      <div className="p-3.5 border-t border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0B1120] flex items-center justify-between gap-2">
        <NavLink
          to="/profile"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 min-w-0 hover:opacity-80 transition-opacity"
        >
          <span className="w-8 h-8 rounded-lg bg-[#EFF6FF] dark:bg-[#1E293B] border border-[#BFDBFE] dark:border-[#334155] text-[#1D72C8] dark:text-[#38BDF8] flex items-center justify-center font-bold text-[11px] shrink-0">
            {user?.name ? getInitials(user.name) : 'EX'}
          </span>
          <div className="min-w-0">
            <span className="text-[13px] font-semibold text-[#0F172A] dark:text-[#F8FAFC] block truncate">
              {user?.name || 'Member'}
            </span>
            <span className="text-[11px] text-[#64748B] dark:text-[#94A3B8] block truncate">
              {user?.email || 'member@snaply.app'}
            </span>
          </div>
        </NavLink>

        <button
          onClick={handleLogout}
          title="Sign out"
          aria-label="Sign out"
          className="p-1.5 text-[#64748B] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] rounded-md hover:bg-[#E2E8F0] dark:hover:bg-[#1E293B] transition-colors cursor-pointer shrink-0"
        >
          <LogOut className="w-4 h-4" strokeWidth={1.85} />
        </button>
      </div>
    </aside>
  );
}
