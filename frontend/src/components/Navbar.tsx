import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Menu,
  Search,
  Plus,
  Moon,
  Sun,
  Bell,
  LogOut,
  Settings,
  CheckCheck,
  Trash2,
  AlertTriangle,
  Repeat,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { apiRequest } from '../api/client';
import { NotificationItem } from '../types';

interface NavbarProps {
  onOpenMobileMenu: () => void;
  onOpenAddModal: () => void;
  onOpenSearchModal: () => void;
  refreshKey?: number;
}

const ROUTE_TITLES: Record<string, { title: string; subtitle: string }> = {
  '/': { title: 'Overview', subtitle: 'Your live financial workspace' },
  '/transactions': { title: 'Transactions', subtitle: 'Ledger, filters & statement exports' },
  '/budgets': { title: 'Budgets & Categories', subtitle: 'Spending guardrails & custom tags' },
  '/analytics': { title: 'Analytics & Reports', subtitle: 'Trends, breakdowns & monthly audit' },
  '/recurring': { title: 'Subscriptions', subtitle: 'Automated recurring bills & burn rate' },
  '/profile': { title: 'Settings', subtitle: 'Profile, currency, theme & security' },
};

export const Navbar: React.FC<NavbarProps> = ({
  onOpenMobileMenu,
  onOpenAddModal,
  onOpenSearchModal,
  refreshKey = 0,
}) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [showProfileMenu, setShowProfileMenu] = useState<boolean>(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentRoute = ROUTE_TITLES[location.pathname] || {
    title: 'SpendWise',
    subtitle: 'Personal Finance',
  };

  const fetchNotifications = async () => {
    try {
      const res = await apiRequest<{ success: boolean; notifications: NotificationItem[]; unreadCount: number }>(
        '/notifications'
      );
      if (res.success) {
        setNotifications(res.notifications);
        setUnreadCount(res.unreadCount);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user, refreshKey]);

  // Close popovers on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const markAllRead = async () => {
    try {
      await apiRequest('/notifications/all/read', { method: 'PUT' });
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
    } catch (err) {
      console.error(err);
    }
  };

  const clearNotifications = async () => {
    try {
      await apiRequest('/notifications/clear', { method: 'DELETE' });
      setUnreadCount(0);
      setNotifications([]);
    } catch (err) {
      console.error(err);
    }
  };

  const getNotificationIcon = (type: NotificationItem['type']) => {
    if (type === 'budget') return <AlertTriangle className="w-4 h-4 text-amber-500" />;
    if (type === 'recurring') return <Repeat className="w-4 h-4 text-indigo-400" />;
    return <Sparkles className="w-4 h-4 text-emerald-500" />;
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/80 dark:bg-[#07090e]/80 backdrop-blur-xl border-b border-slate-200/80 dark:border-white/[0.06] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      {/* Left: Mobile trigger + Page Context */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06]"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:block truncate">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white font-outfit leading-tight">
            {currentRoute.title}
          </h2>
          <p className="text-[11px] text-slate-400 truncate">{currentRoute.subtitle}</p>
        </div>
      </div>

      {/* Right: Command Search + Actions */}
      <div ref={dropdownRef} className="flex items-center gap-2 sm:gap-2.5">
        {/* Global Command Search Bar */}
        <button
          onClick={onOpenSearchModal}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100/90 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-white/[0.15] text-xs transition-all w-40 sm:w-56 md:w-64"
        >
          <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="truncate">Search transactions...</span>
          <kbd className="hidden sm:inline-block ml-auto text-[10px] bg-white dark:bg-white/[0.08] text-slate-500 dark:text-slate-300 px-1.5 py-0.5 rounded border border-slate-200 dark:border-white/[0.08] font-mono">
            ⌘K
          </kbd>
        </button>

        {/* Quick Add Button */}
        <button
          onClick={onOpenAddModal}
          className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-sm shadow-emerald-500/20 transition-all active:scale-95"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.75]" />
          <span>Quick Add</span>
        </button>

        {/* Dark / Light Mode Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
          title="Toggle Theme"
        >
          {theme === 'dark' ? (
            <Sun className="w-[18px] h-[18px] text-amber-400" />
          ) : (
            <Moon className="w-[18px] h-[18px] text-slate-700" />
          )}
        </button>

        {/* Notifications Popover */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications((prev) => !prev);
              setShowProfileMenu(false);
            }}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors relative"
            title="Notifications"
          >
            <Bell className="w-[18px] h-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-[#07090e]">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-[#0e131d] border border-slate-200 dark:border-white/[0.08] rounded-2xl shadow-2xl z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between bg-slate-50/70 dark:bg-white/[0.02]">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider">
                    Alerts & Activity
                  </span>
                  {unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500/15 text-emerald-500">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllRead}
                      className="text-[11px] text-emerald-500 hover:text-emerald-400 flex items-center gap-1 font-semibold"
                    >
                      <CheckCheck className="w-3.5 h-3.5" /> Read all
                    </button>
                  )}
                  {notifications.length > 0 && (
                    <button
                      onClick={clearNotifications}
                      className="text-[11px] text-slate-400 hover:text-rose-400 flex items-center gap-1 font-medium"
                      title="Clear all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-white/[0.05]">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center">
                    <Bell className="w-7 h-7 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                    <p className="text-xs text-slate-400">You&apos;re all caught up!</p>
                  </div>
                ) : (
                  notifications.slice(0, 12).map((n) => (
                    <div
                      key={n.id}
                      className={`p-3.5 flex items-start gap-3 text-xs transition-colors ${
                        n.is_read ? 'opacity-65' : 'bg-emerald-500/[0.04]'
                      }`}
                    >
                      <div className="p-2 rounded-xl bg-slate-100 dark:bg-white/[0.05] shrink-0 mt-0.5">
                        {getNotificationIcon(n.type)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">{n.title}</p>
                        <p className="text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">{n.message}</p>
                        <span className="text-[10px] text-slate-400 mt-1 block">
                          {new Date(n.created_at).toLocaleString([], {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Menu Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowProfileMenu((prev) => !prev);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2 p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 font-extrabold flex items-center justify-center text-xs shadow-sm">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#0e131d] border border-slate-200 dark:border-white/[0.08] rounded-2xl shadow-2xl z-50 p-2">
              <div className="px-3 py-2 border-b border-slate-100 dark:border-white/[0.06] mb-1">
                <p className="font-bold text-sm text-slate-900 dark:text-white truncate">{user?.name}</p>
                <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
              </div>
              <Link
                to="/profile"
                onClick={() => setShowProfileMenu(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05]"
              >
                <Settings className="w-4 h-4 text-slate-400" /> Account Settings
              </Link>
              <button
                onClick={logout}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
