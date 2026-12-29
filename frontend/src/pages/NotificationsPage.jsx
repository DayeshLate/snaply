import React, { useState, useEffect, useMemo } from 'react';
import { Bell, CheckCheck, RefreshCw } from 'lucide-react';
import { notificationService } from '../services/notificationService';
import { useToast } from '../context/ToastContext';
import NotificationItem from '../components/notifications/NotificationItem';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';

export default function NotificationsPage() {
  const { success, error: showError } = useToast();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);
  const [filter, setFilter] = useState('ALL');

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const data = await notificationService.getAll();
      setNotifications(data || []);
    } catch (err) {
      showError(err.message || 'Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      showError(err.message || 'Failed to mark notification as read');
    }
  };

  const handleMarkAllAsRead = async () => {
    setMarkingAll(true);
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      success('All notifications marked as read.');
    } catch (err) {
      showError(err.message || 'Failed to mark all as read');
    } finally {
      setMarkingAll(false);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const displayedNotifications = useMemo(() => {
    if (filter === 'UNREAD') return notifications.filter((n) => !n.isRead);
    return notifications;
  }, [notifications, filter]);

  return (
    <div className="max-w-3xl space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2E8F0] dark:border-[#1E293B] pb-6">
        <div>
          <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#64748B] dark:text-[#64748B]">
            Inbox
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-[#0F172A] dark:text-[#F8FAFC] mt-1">
            Notifications
          </h1>
          <p className="text-[14px] text-[#475569] dark:text-[#94A3B8] mt-1.5">
            Join requests, approvals, and recent activity across your groups.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" onClick={fetchNotifications} title="Refresh">
            <RefreshCw className="w-4 h-4" />
          </Button>
          {unreadCount > 0 && (
            <Button variant="outline" onClick={handleMarkAllAsRead} loading={markingAll} icon={CheckCheck}>
              Mark all read
            </Button>
          )}
        </div>
      </div>

      {/* Underline Filter Tabs */}
      <div className="flex items-center gap-6 border-b border-[#E2E8F0] dark:border-[#1E293B]">
        <button
          onClick={() => setFilter('ALL')}
          className={`pb-3 -mb-px text-[13.5px] border-b-2 transition-colors cursor-pointer ${
            filter === 'ALL'
              ? 'border-[#0F172A] dark:border-[#F8FAFC] text-[#0F172A] dark:text-[#F8FAFC] font-medium'
              : 'border-transparent text-[#64748B] dark:text-[#64748B] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
          }`}
        >
          All <span className="font-mono text-[11px] tabular-nums ml-1 text-[#64748B]">{notifications.length}</span>
        </button>
        <button
          onClick={() => setFilter('UNREAD')}
          className={`pb-3 -mb-px text-[13.5px] border-b-2 transition-colors cursor-pointer ${
            filter === 'UNREAD'
              ? 'border-[#0F172A] dark:border-[#F8FAFC] text-[#0F172A] dark:text-[#F8FAFC] font-medium'
              : 'border-transparent text-[#64748B] dark:text-[#64748B] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
          }`}
        >
          Unread <span className="font-mono text-[11px] tabular-nums ml-1 text-[#1D72C8] dark:text-[#38BDF8]">{unreadCount}</span>
        </button>
      </div>

      {/* List */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <Loader text="Loading notifications..." />
        </div>
      ) : displayedNotifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={filter === 'UNREAD' ? 'All caught up' : 'No notifications yet'}
          description={
            filter === 'UNREAD'
              ? 'You have no unread notifications right now.'
              : 'Updates about group requests and uploads will appear here.'
          }
        />
      ) : (
        <div className="space-y-3">
          {displayedNotifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onMarkAsRead={handleMarkAsRead}
            />
          ))}
        </div>
      )}
    </div>
  );
}
