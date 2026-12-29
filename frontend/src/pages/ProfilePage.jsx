import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, LogOut, ExternalLink } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { groupService } from '../services/groupService';
import { driveService } from '../services/driveService';
import { getInitials, formatDate } from '../utils/formatters';
import Button from '../components/common/Button';
import ConfirmDialog from '../components/common/ConfirmDialog';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [groupCount, setGroupCount] = useState(0);
  const [driveStatus, setDriveStatus] = useState(null);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);

  useEffect(() => {
    groupService
      .getAllGroups()
      .then((res) => setGroupCount(res?.length || 0))
      .catch(() => {});

    driveService
      .getStatus()
      .then((res) => setDriveStatus(res))
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="max-w-3xl space-y-10 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2E8F0] dark:border-[#1E293B] pb-6">
        <div>
          <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#64748B] dark:text-[#64748B]">
            Account
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-[#0F172A] dark:text-[#F8FAFC] mt-1">
            Profile
          </h1>
          <p className="text-[14px] text-[#475569] dark:text-[#94A3B8] mt-1.5">
            Your identity, active memberships, and connected storage.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => setLogoutDialogOpen(true)}
          className="text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-900/50 hover:bg-rose-50 dark:hover:bg-rose-950/30 self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4 mr-1.5" />
          <span>Sign out</span>
        </Button>
      </div>

      {/* Identity Block */}
      <div className="rounded-lg bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] overflow-hidden">
        <div className="p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
          {user?.profilePicture ? (
            <img
              src={user.profilePicture}
              alt={user?.name || 'User'}
              referrerPolicy="no-referrer"
              className="w-20 h-20 rounded-lg object-cover border border-[#E2E8F0] dark:border-[#1E293B]"
            />
          ) : (
            <div className="w-20 h-20 rounded-lg bg-[#F1F5F9] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] text-2xl font-display font-medium flex items-center justify-center shrink-0">
              {getInitials(user?.name)}
            </div>
          )}

          <div className="space-y-1.5 min-w-0">
            <h2 className="font-display text-2xl font-medium text-[#0F172A] dark:text-[#F8FAFC] tracking-[-0.02em]">
              {user?.name || 'Member'}
            </h2>
            <p className="text-[13.5px] text-[#475569] dark:text-[#94A3B8] flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
              <span className="truncate">{user?.email}</span>
            </p>
            <p className="text-[12px] text-[#64748B] dark:text-[#64748B] pt-0.5">
              Verified email · Role: {user?.role || 'USER'}
            </p>
          </div>
        </div>

        {/* Hairline Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 border-t border-[#E2E8F0] dark:border-[#1E293B] divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8F0] dark:divide-[#1E293B]">
          <div className="p-5 sm:px-8">
            <p className="text-[12px] text-[#64748B] dark:text-[#64748B]">Active Groups</p>
            <p className="font-display text-2xl font-medium text-[#0F172A] dark:text-[#F8FAFC] tabular-nums mt-1">
              {groupCount}
            </p>
          </div>

          <div className="p-5 sm:px-8">
            <p className="text-[12px] text-[#64748B] dark:text-[#64748B]">Google Drive</p>
            <p className="text-[15px] font-medium text-[#0F172A] dark:text-[#F8FAFC] mt-1.5">
              {driveStatus?.connected ? 'Connected' : 'Not connected'}
            </p>
          </div>

          <div className="p-5 sm:px-8">
            <p className="text-[12px] text-[#64748B] dark:text-[#64748B]">Member Since</p>
            <p className="text-[15px] font-medium text-[#0F172A] dark:text-[#F8FAFC] mt-1.5">
              {formatDate(user?.createdAt || new Date())}
            </p>
          </div>
        </div>
      </div>

      {/* Storage Shortcut */}
      <div className="rounded-lg bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1">
          <h3 className="font-display text-xl font-medium text-[#0F172A] dark:text-[#F8FAFC]">
            Google Drive storage
          </h3>
          <p className="text-[13.5px] text-[#475569] dark:text-[#94A3B8] max-w-lg leading-relaxed">
            Connect your Google Drive account to back up group albums in full original resolution.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => navigate('/settings')}
          className="shrink-0 flex items-center gap-2"
        >
          <span>Manage storage</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Button>
      </div>

      <ConfirmDialog
        isOpen={logoutDialogOpen}
        onClose={() => setLogoutDialogOpen(false)}
        onConfirm={handleLogout}
        title="Sign out"
        message="Are you sure you want to sign out of your Snaply account?"
        confirmText="Sign out"
        danger
      />
    </div>
  );
}
