import {
  LayoutDashboard,
  Users,
  FileText,
  Send,
  ClipboardList,
  Settings,
  Mail,
  ChevronLeft,
  ChevronRight,
  Zap,
  X,
  BookOpen,
} from 'lucide-react';
import { PageType } from '../types';

interface SidebarProps {
  currentPage: PageType;
  onNavigate: (page: PageType) => void;
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen?: boolean;
}

const navItems: {
  id: PageType;
  label: string;
  icon: React.ReactNode;
  badge?: string;
  badgeColor?: string;
  desc?: string;
}[] = [
  { id: 'dashboard', label: 'Dashboard',  icon: <LayoutDashboard size={20} />, desc: 'Overview & statistics' },
  { id: 'contacts',  label: 'Contacts',   icon: <Users size={20} />,           badge: '12',  badgeColor: 'bg-blue-100 text-blue-700',     desc: 'Manage recipients' },
  { id: 'templates', label: 'Templates',  icon: <FileText size={20} />,        badge: '2',   badgeColor: 'bg-violet-100 text-violet-700',  desc: 'HTML email templates' },
  { id: 'campaign',  label: 'Campaign',   icon: <Send size={20} />,            badge: 'NEW', badgeColor: 'bg-emerald-100 text-emerald-700',desc: 'Launch a campaign' },
  { id: 'logs',      label: 'Logs',       icon: <ClipboardList size={20} />,   desc: 'Sending history' },
  { id: 'settings',  label: 'Settings',  icon: <Settings size={20} />,        desc: 'API & configuration' },
  { id: 'readme',    label: 'README',     icon: <BookOpen size={20} />,        badge: '📖', badgeColor: 'bg-teal-100 text-teal-700', desc: 'Setup guide' },
];

export default function Sidebar({
  currentPage,
  onNavigate,
  collapsed,
  onToggle,
  mobileOpen = false,
}: SidebarProps) {
  return (
    <aside
      className={`
        fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-slate-200 bg-white shadow-sm transition-all duration-300
        ${collapsed ? 'w-16' : 'w-64'}
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}
    >
      {/* Logo */}
      <div className={`flex h-16 items-center border-b border-slate-100 ${collapsed ? 'justify-center px-2' : 'gap-3 px-4'}`}>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-md shadow-indigo-200">
          <Mail size={18} className="text-white" />
        </div>
        {!collapsed && (
          <div className="flex-1 overflow-hidden">
            <h1 className="truncate text-sm font-bold text-slate-800">Email Automation</h1>
            <p className="truncate text-[10px] text-slate-400">Gmail + Google Sheets</p>
          </div>
        )}
        {/* Mobile close */}
        {!collapsed && mobileOpen && (
          <button
            onClick={onToggle}
            className="lg:hidden ml-auto flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Gmail API status */}
      {!collapsed && (
        <div className="mx-3 mt-3 flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-100 px-3 py-2">
          <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-medium text-emerald-700">Gmail API active</span>
          <Zap size={11} className="text-emerald-500 ml-auto" />
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 py-3">
        {navItems.map((item) => {
          const isActive = currentPage === item.id;
          const showDivider = item.id === 'readme';
          return (
            <div key={item.id}>
              {showDivider && (
                <div className={`my-2 ${collapsed ? 'px-1' : 'px-1'}`}>
                  <div className="border-t border-slate-100" />
                  {!collapsed && (
                    <p className="text-[9px] font-semibold text-slate-300 uppercase tracking-widest px-2 pt-2">Help</p>
                  )}
                </div>
              )}
              <button
                onClick={() => onNavigate(item.id)}
                title={collapsed ? item.label : undefined}
                className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? item.id === 'readme'
                      ? 'bg-gradient-to-r from-teal-50 to-cyan-50 text-teal-700 shadow-sm border border-teal-100/80'
                      : 'bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-700 shadow-sm border border-indigo-100/80'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {/* Active bar */}
                {isActive && (
                  <div className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full ${
                    item.id === 'readme' ? 'bg-teal-500' : 'bg-indigo-500'
                  }`} />
                )}

                <span className={`shrink-0 transition-colors ${
                  isActive
                    ? item.id === 'readme' ? 'text-teal-600' : 'text-indigo-600'
                    : 'text-slate-400 group-hover:text-slate-600'
                }`}>
                  {item.icon}
                </span>

                {!collapsed && (
                  <>
                    <div className="flex-1 text-left min-w-0">
                      <p className="truncate leading-none">{item.label}</p>
                      {item.desc && !isActive && (
                        <p className="truncate text-[10px] text-slate-400 mt-0.5 font-normal">{item.desc}</p>
                      )}
                    </div>
                    {item.badge && (
                      <span className={`shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded-full ${item.badgeColor}`}>
                        {item.badge}
                      </span>
                    )}
                  </>
                )}

                {/* Collapsed badge dot */}
                {collapsed && item.badge && (
                  <div className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-indigo-500 text-white text-[9px] font-bold flex items-center justify-center">
                    {item.badge === 'NEW' ? '!' : item.badge}
                  </div>
                )}
              </button>
            </div>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="border-t border-slate-100 p-3 space-y-2">
        {/* Daily limit */}
        {!collapsed && (
          <div className="rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 p-3 text-white">
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-xs font-semibold">Today's limit</p>
              <span className="text-[11px] font-bold opacity-90">9 / 50</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-white/20 overflow-hidden">
              <div className="h-full rounded-full bg-white transition-all" style={{ width: '18%' }} />
            </div>
            <p className="text-[10px] text-indigo-200 mt-1.5">41 emails remaining</p>
          </div>
        )}

        {/* Collapse toggle */}
        <button
          onClick={onToggle}
          className="flex w-full items-center justify-center gap-2 rounded-lg p-2 text-xs text-slate-400 transition-colors hover:bg-slate-50 hover:text-slate-600"
          title={collapsed ? 'Expand menu' : 'Collapse menu'}
        >
          {collapsed
            ? <ChevronRight size={18} />
            : <><ChevronLeft size={16} /><span>Collapse</span></>
          }
        </button>
      </div>
    </aside>
  );
}
