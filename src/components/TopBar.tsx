import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Download,
  FileBarChart2,
  Menu,
  RefreshCw,
  Search,
  Settings,
} from 'lucide-react';
import type { WorkspaceView } from '../types';

interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  unread: boolean;
}

interface TopBarProps {
  pageTitle: string;
  breadcrumbLabel: string;
  onOpenMobileMenu: () => void;
  onFocusSearch: () => void;
  onNavigate: (view: WorkspaceView) => void;
  onRefresh: () => void;
  onExportCsv: () => void;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: 'CGPA Milestone Reached',
    detail: '6 students across CSE, IT, and AI & DS maintain above 9.00 CGPA.',
    unread: true,
  },
  {
    id: 'n2',
    title: 'Placement Roster Verified',
    detail: '13 eligible final and pre-final year students synced for drive.',
    unread: true,
  },
  {
    id: 'n3',
    title: 'Grade Entry Pending',
    detail: '1 first-year transfer record (STU-2026-017) awaiting CGPA update.',
    unread: false,
  },
];

export function TopBar({
  pageTitle,
  breadcrumbLabel,
  onOpenMobileMenu,
  onFocusSearch,
  onNavigate,
  onRefresh,
  onExportCsv,
}: TopBarProps) {
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const markAllRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })));
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-[#26364F] bg-[#0F172A]/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Left: Mobile Trigger + Title + Breadcrumb */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#26364F] bg-[#17243B] text-[#94A3B8] transition-colors hover:border-[#3B82F6]/50 hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6] lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate font-display text-base font-bold tracking-tight text-[#F8FAFC] sm:text-lg">
            {pageTitle}
          </h1>
          <nav aria-label="Breadcrumb" className="hidden items-center gap-1.5 text-xs text-[#94A3B8] sm:flex">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="hover:text-[#60A5FA] focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
            >
              Home
            </button>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-[#60A5FA]">{breadcrumbLabel}</span>
          </nav>
        </div>
      </div>

      {/* Right: Search Icon, Notification Icon with Indicator, Profile Avatar & Dropdown */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onFocusSearch}
          aria-label="Quick search students"
          title="Jump to search"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#26364F] bg-[#17243B] text-[#94A3B8] transition-colors hover:border-[#3B82F6]/50 hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6]"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-expanded={notifOpen}
            aria-haspopup="menu"
            aria-label={
              unreadCount > 0
                ? `Notifications, ${unreadCount} unread`
                : 'Notifications'
            }
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#26364F] bg-[#17243B] text-[#94A3B8] transition-colors hover:border-[#3B82F6]/50 hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6]"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {unreadCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#3B82F6] ring-2 ring-[#17243B]"
              />
            )}
          </button>

          {notifOpen && (
            <div
              role="menu"
              aria-label="Notifications panel"
              className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-[#26364F] bg-[#17243B] shadow-xl shadow-[#0B1220]/70"
            >
              <div className="flex items-center justify-between border-b border-[#26364F] px-4 py-3">
                <span className="text-xs font-semibold text-[#F8FAFC]">
                  Notifications ({unreadCount} unread)
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-xs font-medium text-[#60A5FA] hover:text-[#3B82F6] focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="divide-y divide-[#26364F]">
                {notifications.map((item) => (
                  <div
                    key={item.id}
                    className={`px-4 py-3 text-left ${
                      item.unread ? 'bg-[#1E2F4D]/40' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#F8FAFC]">
                        {item.title}
                      </p>
                      {item.unread && (
                        <span className="text-[11px] font-medium text-[#60A5FA]">
                          New
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[#94A3B8]">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            aria-expanded={profileOpen}
            aria-haspopup="menu"
            aria-label="Admin profile menu"
            className="flex h-10 items-center gap-2.5 rounded-xl border border-[#26364F] bg-[#17243B] pl-1.5 pr-2.5 transition-colors hover:border-[#3B82F6]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6]"
          >
            {avatarError ? (
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#3B82F6] text-xs font-bold text-white">
                AD
              </div>
            ) : (
              <img
                src="/src/assets/images/avatar_admin_user_1796968754058.jpg"
                alt="Admin user avatar"
                referrerPolicy="no-referrer"
                onError={() => setAvatarError(true)}
                className="h-7 w-7 rounded-lg object-cover"
              />
            )}
            <span className="hidden text-sm font-medium text-[#F8FAFC] sm:inline">
              Admin
            </span>
            <ChevronDown
              className="h-4 w-4 text-[#94A3B8]"
              aria-hidden="true"
            />
          </button>

          {profileOpen && (
            <div
              role="menu"
              aria-label="Admin options"
              className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-[#26364F] bg-[#17243B] py-1.5 shadow-xl shadow-[#0B1220]/70"
            >
              <div className="border-b border-[#26364F] px-4 py-2.5">
                <p className="text-xs font-semibold text-[#F8FAFC]">Admin</p>
                <p className="text-[11px] text-[#94A3B8]">
                  Academic Operations Lead
                </p>
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onRefresh();
                  setProfileOpen(false);
                }}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs font-medium text-[#F8FAFC] hover:bg-[#1E2F4D] focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
              >
                <RefreshCw className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                <span>Refresh Records</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onExportCsv();
                  setProfileOpen(false);
                }}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs font-medium text-[#F8FAFC] hover:bg-[#1E2F4D] focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
              >
                <Download className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onNavigate('reports');
                  setProfileOpen(false);
                }}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs font-medium text-[#F8FAFC] hover:bg-[#1E2F4D] focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
              >
                <FileBarChart2 className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                <span>Reports &amp; Exports</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onNavigate('settings');
                  setProfileOpen(false);
                }}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs font-medium text-[#F8FAFC] hover:bg-[#1E2F4D] focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
              >
                <Settings className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                <span>Registry Settings</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
