import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { HardDrive, RefreshCw, Copy, Check } from 'lucide-react';
import { driveService } from '../services/driveService';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import ConfirmDialog from '../components/common/ConfirmDialog';

export default function SettingsPage() {
  const { user } = useAuth();
  const { success, error: showError } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [driveStatus, setDriveStatus] = useState(null);
  const [loadingDrive, setLoadingDrive] = useState(true);
  const [connectingDrive, setConnectingDrive] = useState(false);
  const [disconnectDialogOpen, setDisconnectDialogOpen] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [copiedFolderId, setCopiedFolderId] = useState(false);

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);

  useEffect(() => {
    const driveParam = searchParams.get('drive');
    const emailParam = searchParams.get('email');
    const driveError = searchParams.get('drive_error');

    if (driveParam === 'connected') {
      success(`Google Drive connected${emailParam ? ` (${emailParam})` : ''}.`);
      setSearchParams({});
    } else if (driveError) {
      showError(`Google Drive connection failed: ${driveError}`);
      setSearchParams({});
    }
  }, [searchParams, setSearchParams, success, showError]);

  const loadDriveStatus = async () => {
    setLoadingDrive(true);
    try {
      const data = await driveService.getStatus();
      setDriveStatus(data);
    } catch {
      setDriveStatus({ connected: false });
    } finally {
      setLoadingDrive(false);
    }
  };

  useEffect(() => {
    loadDriveStatus();
  }, []);

  const handleConnectDrive = async () => {
    setConnectingDrive(true);
    try {
      const res = await driveService.getAuthUrl();
      if (res && res.authUrl) {
        window.location.href = res.authUrl;
      } else {
        throw new Error('Failed to retrieve Google Drive authorization link');
      }
    } catch (err) {
      showError(err.message || 'Google Drive OAuth is not configured on this server.');
      setConnectingDrive(false);
    }
  };

  const handleDisconnectDrive = async () => {
    setDisconnecting(true);
    try {
      await driveService.disconnect();
      success('Google Drive disconnected.');
      setDisconnectDialogOpen(false);
      loadDriveStatus();
    } catch (err) {
      showError(err.message || 'Failed to disconnect Google Drive');
    } finally {
      setDisconnecting(false);
    }
  };

  const handleCopyFolderId = (folderId) => {
    if (!folderId) return;
    navigator.clipboard.writeText(folderId);
    setCopiedFolderId(true);
    setTimeout(() => setCopiedFolderId(false), 2000);
  };

  return (
    <div className="max-w-3xl space-y-10 pb-12">
      {/* Header */}
      <div className="border-b border-[#E2E8F0] dark:border-[#1E293B] pb-6">
        <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#64748B] dark:text-[#64748B]">
          Preferences
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-[#0F172A] dark:text-[#F8FAFC] mt-1">
          Settings
        </h1>
        <p className="text-[14px] text-[#475569] dark:text-[#94A3B8] mt-1.5">
          Manage cloud storage, notification preferences, and active session details.
        </p>
      </div>

      {/* Google Drive Section */}
      <section className="rounded-lg bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] overflow-hidden">
        <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] dark:border-[#1E293B]">
          <div>
            <h2 className="font-display text-xl font-medium text-[#0F172A] dark:text-[#F8FAFC]">
              Google Drive storage
            </h2>
            <p className="text-[13px] text-[#64748B] dark:text-[#64748B] mt-0.5">
              Optional cloud backup for group albums and uncompressed originals.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[12.5px] font-medium text-[#475569] dark:text-[#94A3B8]">
              {driveStatus?.connected ? 'Connected' : 'Disconnected'}
            </span>
            <Button variant="outline" size="sm" onClick={loadDriveStatus} title="Refresh status">
              <RefreshCw className={`w-3.5 h-3.5 ${loadingDrive ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {loadingDrive ? (
            <div className="py-6 flex justify-center">
              <Loader text="Checking Drive connection..." />
            </div>
          ) : driveStatus?.connected ? (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px]">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.06em] text-[#64748B] block">
                    Google Account
                  </span>
                  <span className="font-medium text-[#0F172A] dark:text-[#F8FAFC] mt-1 block truncate">
                    {driveStatus.googleEmail || 'Connected account'}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] uppercase tracking-[0.06em] text-[#64748B] block">
                    Root Folder ID
                  </span>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="font-mono text-[12px] text-[#0F172A] dark:text-[#F8FAFC] truncate">
                      {driveStatus.driveRootFolderId || 'Default root'}
                    </span>
                    {driveStatus.driveRootFolderId && (
                      <button
                        type="button"
                        onClick={() => handleCopyFolderId(driveStatus.driveRootFolderId)}
                        className="p-1 text-[#64748B] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] cursor-pointer"
                        title="Copy folder ID"
                      >
                        {copiedFolderId ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#E2E8F0] dark:border-[#1E293B]">
                <Button variant="outline" onClick={handleConnectDrive} loading={connectingDrive}>
                  Reconnect
                </Button>
                <Button variant="danger" onClick={() => setDisconnectDialogOpen(true)}>
                  Disconnect
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <p className="text-[13.5px] text-[#475569] dark:text-[#94A3B8] leading-relaxed max-w-lg">
                Connect your Drive account to automatically store full-resolution copies inside a dedicated Snaply folder. Snaply cannot access your other files.
              </p>
              <Button onClick={handleConnectDrive} loading={connectingDrive} className="shrink-0">
                <HardDrive className="w-4 h-4 mr-1.5" />
                <span>Connect Drive</span>
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Notifications */}
      <section className="rounded-lg bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] overflow-hidden">
        <div className="p-6 border-b border-[#E2E8F0] dark:border-[#1E293B]">
          <h2 className="font-display text-xl font-medium text-[#0F172A] dark:text-[#F8FAFC]">
            Notifications
          </h2>
          <p className="text-[13px] text-[#64748B] dark:text-[#64748B] mt-0.5">
            Control in-app updates and message sounds.
          </p>
        </div>

        <div className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
          <div
            onClick={() => setNotificationsEnabled(!notificationsEnabled)}
            className="px-6 py-4 flex items-center justify-between gap-4 cursor-pointer hover:bg-[#F1F5F9]/40 dark:hover:bg-[#1E293B]/40 transition-colors"
          >
            <div>
              <p className="text-[14px] font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                In-app activity alerts
              </p>
              <p className="text-[12.5px] text-[#64748B] dark:text-[#64748B] mt-0.5">
                Notify for join requests, role changes, and new uploads.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={notificationsEnabled}
              className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
                notificationsEnabled
                  ? 'bg-[#0F172A] dark:bg-[#F8FAFC]'
                  : 'bg-[#E2E8F0] dark:bg-[#1E293B]'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white dark:bg-[#0B1120] shadow transform transition mt-0.5 ${
                  notificationsEnabled ? 'translate-x-4.5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          <div
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="px-6 py-4 flex items-center justify-between gap-4 cursor-pointer hover:bg-[#F1F5F9]/40 dark:hover:bg-[#1E293B]/40 transition-colors"
          >
            <div>
              <p className="text-[14px] font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                Message sound effects
              </p>
              <p className="text-[12.5px] text-[#64748B] dark:text-[#64748B] mt-0.5">
                Play a soft chime when new group chat messages arrive.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={soundEnabled}
              className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
                soundEnabled
                  ? 'bg-[#0F172A] dark:bg-[#F8FAFC]'
                  : 'bg-[#E2E8F0] dark:bg-[#1E293B]'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white dark:bg-[#0B1120] shadow transform transition mt-0.5 ${
                  soundEnabled ? 'translate-x-4.5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* Session Details */}
      <section className="rounded-lg bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] overflow-hidden">
        <div className="p-6 border-b border-[#E2E8F0] dark:border-[#1E293B]">
          <h2 className="font-display text-xl font-medium text-[#0F172A] dark:text-[#F8FAFC]">
            Security &amp; session
          </h2>
        </div>

        <div className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B] text-[13.5px]">
          <div className="px-6 py-4 flex items-center justify-between gap-4">
            <span className="text-[#64748B] dark:text-[#64748B]">Active account</span>
            <span className="font-medium text-[#0F172A] dark:text-[#F8FAFC] truncate">
              {user?.email}
            </span>
          </div>
          <div className="px-6 py-4 flex items-center justify-between gap-4">
            <span className="text-[#64748B] dark:text-[#64748B]">Session type</span>
            <span className="font-medium text-[#0F172A] dark:text-[#F8FAFC]">
              HTTP-Only cookie
            </span>
          </div>
          <div className="px-6 py-4 flex items-center justify-between gap-4">
            <span className="text-[#64748B] dark:text-[#64748B]">Access model</span>
            <span className="font-medium text-[#0F172A] dark:text-[#F8FAFC]">
              Role-based permissions
            </span>
          </div>
        </div>
      </section>

      <ConfirmDialog
        isOpen={disconnectDialogOpen}
        onClose={() => setDisconnectDialogOpen(false)}
        onConfirm={handleDisconnectDrive}
        loading={disconnecting}
        title="Disconnect Google Drive"
        message="Are you sure you want to disconnect Google Drive? Existing files stay safe in your Drive account."
        confirmText="Disconnect"
        danger
      />
    </div>
  );
}
