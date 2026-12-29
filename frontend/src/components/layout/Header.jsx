import React, { useState, useEffect } from 'react';
import {
  Menu,
  Bell,
  User,
  LogOut,
  Settings,
  Search,
  Plus,
  FolderLock,
  Users,
  Upload,
  MessageSquare,
  Sun,
  Moon,
} from 'lucide-react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { notificationService } from '../../services/notificationService';
import { getInitials } from '../../utils/formatters';

export default function Header({
  hasScrolled = false,
  onOpenMobile,
  onOpenCommandPalette,
  onCreateAlbum,
  onCreateGroup,
  onUploadMedia,
  onToggleChat,
  isChatOpen = false,
}) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [unreadCount, setUnreadCount] = useState(0);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [createDropdownOpen, setCreateDropdownOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const loadUnread = async () => {
      try {
        const count = await notificationService.getUnreadCount();
        if (active) setUnreadCount(count);
      } catch {
        // ignore
      }
    };
    loadUnread();
    const timer = setInterval(loadUnread, 30000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const getPageTitle = () => {
    const p = location.pathname;
    if (p.startsWith('/groups/')) return 'Group Library';
    if (p.includes('/groups')) return 'Groups';
    if (p.includes('/albums')) return 'Albums';
    if (p.includes('/shared')) return 'Media Library';
    if (p.includes('/notifications')) return 'Notifications';
    if (p.includes('/settings')) return 'Settings';
    if (p.includes('/profile')) return 'Profile';
    return 'Overview';
  };

  return (
    <header
      className={`h-16 px-5 sm:px-8 lg:px-10 flex items-center justify-between gap-4 sticky top-0 z-20 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-sm border-b transition-colors duration-200 ${
        hasScrolled
          ? 'border-[#E2E8F0] dark:border-[#1E293B]'
          : 'border-[#E2E8F0]/80 dark:border-[#1E293B]/80'
      }`}
    >
      {/* Left: Mobile menu & Page title */}
      <div className="flex items-center gap-3 min-w-0 shrink-0">
        <button
          onClick={onOpenMobile}
          className="lg:hidden p-2 -ml-2 text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] rounded-lg cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <span className="text-[18px] sm:text-[20px] font-bold tracking-[-0.025em] text-[#0F172A] dark:text-[#F8FAFC] whitespace-nowrap">
          {getPageTitle()}
        </span>
      </div>

      {/* Center: Command search trigger */}
      <div className="hidden md:flex items-center max-w-sm w-full">
        <button
          onClick={onOpenCommandPalette}
          className="w-full flex items-center justify-between px-3 py-1.5 bg-[#F8FAFC] dark:bg-[#1E293B] hover:bg-[#F1F5F9] dark:hover:bg-[#334155]/70 border border-[#E2E8F0] dark:border-[#334155] rounded-lg text-[13px] text-[#64748B] dark:text-[#94A3B8] transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Search photos, albums, groups...</span>
          </span>
          <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] text-[#64748B] dark:text-[#94A3B8] shrink-0">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-1.5 shrink-0">
        {/* Create Dropdown */}
        <div className="relative mr-1">
          <button
            onClick={() => setCreateDropdownOpen(!createDropdownOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1D72C8] hover:bg-[#155BA3] dark:bg-[#0284C7] dark:hover:bg-[#0EA5E9] text-white font-semibold text-[13px] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-[0_1px_2px_rgba(15,23,42,0.1)]"
            title="Create new"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2.2} />
            <span className="hidden sm:inline">Create</span>
          </button>

          {createDropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setCreateDropdownOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#111827] rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] shadow-lg p-1.5 z-50 text-[13px]">
                <button
                  onClick={() => {
                    setCreateDropdownOpen(false);
                    onCreateAlbum && onCreateAlbum();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] transition-colors cursor-pointer text-left"
                >
                  <FolderLock className="w-4 h-4 text-[#64748B]" />
                  <span>New album</span>
                </button>
                <button
                  onClick={() => {
                    setCreateDropdownOpen(false);
                    onCreateGroup && onCreateGroup();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] transition-colors cursor-pointer text-left"
                >
                  <Users className="w-4 h-4 text-[#64748B]" />
                  <span>New group</span>
                </button>
                <button
                  onClick={() => {
                    setCreateDropdownOpen(false);
                    onUploadMedia && onUploadMedia();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] transition-colors cursor-pointer text-left"
                >
                  <Upload className="w-4 h-4 text-[#64748B]" />
                  <span>Upload media</span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          className="p-2 text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] rounded-lg transition-colors cursor-pointer"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4" strokeWidth={1.85} />
          ) : (
            <Moon className="w-4 h-4" strokeWidth={1.85} />
          )}
        </button>

        {/* Notifications */}
        <NavLink
          to="/notifications"
          aria-label="View notifications"
          className="relative p-2 text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] rounded-lg transition-colors"
        >
          <Bell className="w-4 h-4" strokeWidth={1.85} />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#1D72C8] dark:bg-[#38BDF8]" />
          )}
        </NavLink>

        {/* Chat Toggle */}
        <button
          onClick={onToggleChat}
          aria-label="Toggle group chat sidebar"
          title={isChatOpen ? 'Close chat' : 'Open group chat'}
          className={`p-2 rounded-lg transition-colors cursor-pointer ${
            isChatOpen
              ? 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D72C8] dark:text-[#38BDF8]'
              : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B]'
          }`}
        >
          <MessageSquare className="w-4 h-4" strokeWidth={1.85} />
        </button>

        {/* Profile Menu */}
        <div className="relative pl-1">
          <button
            onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
            aria-label="User account menu"
            className="w-8 h-8 rounded-lg bg-[#EFF6FF] dark:bg-[#1E293B] border border-[#BFDBFE] dark:border-[#334155] text-[#1D72C8] dark:text-[#38BDF8] flex items-center justify-center font-bold text-[11px] cursor-pointer hover:border-[#1D72C8]/50 transition-colors"
          >
            {user?.name ? getInitials(user.name) : 'EX'}
          </button>

          {profileDropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setProfileDropdownOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-[#111827] rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] shadow-lg p-1.5 z-50 text-[13px]">
                <div className="px-3 py-2 border-b border-[#E2E8F0] dark:border-[#1E293B] mb-1">
                  <p className="font-semibold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                    {user?.name || 'Member'}
                  </p>
                  <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] truncate">
                    {user?.email}
                  </p>
                </div>
                <NavLink
                  to="/profile"
                  onClick={() => setProfileDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B]"
                >
                  <User className="w-4 h-4 text-[#64748B]" />
                  <span>Profile</span>
                </NavLink>
                <NavLink
                  to="/settings"
                  onClick={() => setProfileDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B]"
                >
                  <Settings className="w-4 h-4 text-[#64748B]" />
                  <span>Settings</span>
                </NavLink>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer text-left mt-1 border-t border-[#E2E8F0] dark:border-[#1E293B]"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign out</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
