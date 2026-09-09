import React, { useState, useEffect } from 'react';
import { Bell, CheckCheck, Trash2, ShieldAlert } from 'lucide-react';
import { apiRequest } from '../api/client';
import { NotificationItem } from '../types';
import { useToast } from '../context/ToastContext';

export const NotificationsPage: React.FC = () => {
  const { showToast } = useToast();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ success: boolean; notifications: NotificationItem[] }>('/notifications');
      if (res.success) {
        setNotifications(res.notifications);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAllRead = async () => {
    try {
      await apiRequest('/notifications/all/read', { method: 'PUT' });
      showToast('All notifications marked as read', 'success');
      fetchNotifications();
    } catch (err: any) {
      showToast(err.message || 'Failed to update notifications', 'error');
    }
  };

  const clearAll = async () => {
    if (!window.confirm('Clear all notification history?')) return;
    try {
      await apiRequest('/notifications/clear', { method: 'DELETE' });
      showToast('Notifications cleared', 'success');
      setNotifications([]);
    } catch (err: any) {
      showToast(err.message || 'Failed to clear notifications', 'error');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-outfit tracking-tight">
            Notification Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Budget threshold triggers, recurring payment executions, and financial alerts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={markAllRead}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold"
          >
            <CheckCheck className="w-4 h-4 text-emerald-500" /> Mark All Read
          </button>
          <button
            onClick={clearAll}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/10 text-rose-500 text-xs font-semibold border border-rose-500/20"
          >
            <Trash2 className="w-4 h-4" /> Clear All
          </button>
        </div>
      </div>

      <div className="glass-card divide-y divide-slate-100 dark:divide-slate-800/60 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading Notifications...</div>
        ) : notifications.length === 0 ? (
          <div className="p-12 text-center text-slate-400">No notifications found in history.</div>
        ) : (
          notifications.map((n) => (
            <div key={n.id} className={`p-4 flex items-start gap-3.5 transition-colors ${n.is_read ? 'opacity-70' : 'bg-emerald-500/5'}`}>
              <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500 shrink-0">
                <Bell className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">{n.title}</h4>
                  <span className="text-[10px] text-slate-400">{new Date(n.created_at).toLocaleString()}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{n.message}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
