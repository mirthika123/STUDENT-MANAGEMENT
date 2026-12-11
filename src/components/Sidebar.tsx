import {
  BarChart3,
  BookOpenCheck,
  Briefcase,
  Building2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  LayoutDashboard,
  Settings,
  Users,
  X,
} from 'lucide-react';
import type { WorkspaceView } from '../types';

interface SidebarProps {
  activeView: WorkspaceView;
  onSelectView: (view: WorkspaceView) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: WorkspaceView;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'academic-records', label: 'Academic Records', icon: BookOpenCheck },
  { id: 'departments', label: 'Departments', icon: Building2 },
  {
    id: 'placement-management',
    label: 'Placement Management',
    icon: Briefcase,
  },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({
  activeView,
  onSelectView,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleNavClick = (view: WorkspaceView) => {
    onSelectView(view);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#0B1220]/75 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Primary Sidebar"
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-[#26364F] bg-[#111C32] transition-all duration-200 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${collapsed ? 'lg:w-[76px] w-64' : 'w-64'}`}
      >
        {/* Top Brand Block */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#26364F] px-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] text-white shadow-sm shadow-[#3B82F6]/30">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </div>

            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold tracking-wider text-[#F8FAFC]">
                  STUDENT HUB
                </p>
                <p className="truncate text-[11px] font-medium text-[#94A3B8]">
                  Management System
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-[#17243B] hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6] lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#26364F] bg-[#0F172A]/60 text-[#94A3B8] transition-colors hover:border-[#3B82F6]/50 hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6] lg:flex"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Navigation Menu */}
        <nav
          aria-label="Workspace navigation"
          className="flex-1 space-y-1 overflow-y-auto p-3"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
                aria-label={item.label}
                title={collapsed ? item.label : undefined}
                className={`group flex min-h-[42px] w-full items-center rounded-xl px-3 py-2 text-left text-sm font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA] ${
                  collapsed ? 'lg:justify-center lg:px-0 gap-3' : 'gap-3'
                } ${
                  isActive
                    ? 'bg-[#3B82F6] text-white shadow-md shadow-[#3B82F6]/25'
                    : 'text-[#94A3B8] hover:bg-[#17243B] hover:text-[#F8FAFC]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 transition-colors ${
                    isActive
                      ? 'text-white'
                      : 'text-[#94A3B8] group-hover:text-[#60A5FA]'
                  }`}
                  aria-hidden="true"
                />
                {!collapsed && (
                  <span className="truncate whitespace-nowrap">
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer Info */}
        <div className="shrink-0 border-t border-[#26364F] px-4 py-3.5">
          {collapsed ? (
            <p
              className="text-center font-mono text-[11px] font-medium text-[#94A3B8]"
              title="Academic Year 2025–26"
            >
              25–26
            </p>
          ) : (
            <div>
              <p className="text-xs font-medium text-[#F8FAFC]">
                Academic Year 2025–26
              </p>
              <p className="mt-0.5 text-[11px] text-[#94A3B8]">
                Enterprise Registry
              </p>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
