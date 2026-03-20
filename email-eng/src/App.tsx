import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ContactsPage from './components/ContactsPage';
import TemplatesPage from './components/TemplatesPage';
import CampaignPage from './pages/CampaignPage';
import LogsPage from './pages/LogsPage';
import SettingsPage from './pages/SettingsPage';
import ReadmePage from './pages/ReadmePage';
import { PageType } from './types';
import { useAppStore } from './store/useStore';
import {
  Mail, Settings, Activity, Send,
  FileText, Users, LayoutDashboard,
  Menu, BookOpen,
} from 'lucide-react';

const PAGE_META: Record<PageType, { label: string; icon: React.ReactNode; desc: string; color: string }> = {
  dashboard: { label: 'Dashboard',  icon: <LayoutDashboard size={16} />, desc: 'System overview and campaign statistics',        color: 'text-indigo-600'  },
  contacts:  { label: 'Contacts',   icon: <Users size={16} />,           desc: 'Manage mailing list recipients',                 color: 'text-blue-600'    },
  templates: { label: 'Templates',  icon: <Mail size={16} />,            desc: 'HTML email templates with personalization',      color: 'text-violet-600'  },
  campaign:  { label: 'Campaign',   icon: <Send size={16} />,            desc: 'Launch and monitor email campaigns',             color: 'text-emerald-600' },
  logs:      { label: 'Logs',       icon: <FileText size={16} />,        desc: 'Send history and CSV export',                   color: 'text-amber-600'   },
  settings:  { label: 'Settings',   icon: <Settings size={16} />,        desc: 'API keys, configuration and Python code',       color: 'text-slate-600'   },
  readme:    { label: 'README',     icon: <BookOpen size={16} />,        desc: 'Gmail API & Google Sheets setup guide',         color: 'text-teal-600'    },
};

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageType>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const store = useAppStore();

  const pageInfo = PAGE_META[currentPage];

  const navigate = (page: PageType) => {
    setCurrentPage(page);
    setMobileSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sentToday = store.logs.filter(l => {
    const today = new Date().toISOString().slice(0, 10);
    return l.sentAt.startsWith(today);
  }).length;
  const activeContacts = store.contacts.filter(c => c.status === 'Active').length;

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard stats={store.stats} onNavigate={navigate} />;
      case 'contacts':
        return (
          <ContactsPage
            contacts={store.contacts}
            addContact={store.addContact}
            updateContact={store.updateContact}
            deleteContacts={store.deleteContacts}
            importContacts={store.importContacts}
          />
        );
      case 'templates':
        return (
          <TemplatesPage
            templates={store.templates}
            updateTemplate={store.updateTemplate}
            addTemplate={store.addTemplate}
            deleteTemplate={store.deleteTemplate}
          />
        );
      case 'campaign':
        return (
          <CampaignPage
            contacts={store.contacts}
            templates={store.templates}
            addLog={store.addLog}
            addCampaign={store.addCampaign}
            updateContactStatus={store.updateContactStatus}
          />
        );
      case 'logs':
        return <LogsPage logs={store.logs} campaigns={store.campaigns} />;
      case 'settings':
        return <SettingsPage />;
      case 'readme':
        return <ReadmePage />;
      default:
        return <Dashboard stats={store.stats} onNavigate={navigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile overlay */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/30 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <Sidebar
        currentPage={currentPage}
        onNavigate={navigate}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        mobileOpen={mobileSidebarOpen}
      />

      {/* Main */}
      <main
        className={`min-h-screen flex flex-col transition-all duration-300 ${
          sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'
        }`}
      >
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 lg:px-6 backdrop-blur-md shadow-sm">
          {/* Left */}
          <div className="flex items-center gap-3">
            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
              className="lg:hidden flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
            >
              <Menu size={18} />
            </button>

            <div className={`flex items-center gap-1.5 ${pageInfo.color}`}>
              {pageInfo.icon}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="hidden sm:inline text-xs text-slate-400">Email Automation</span>
                <span className="hidden sm:inline text-slate-300 text-xs">/</span>
                <span className="text-sm font-bold text-slate-800">{pageInfo.label}</span>
              </div>
              <p className="hidden sm:block text-[11px] text-slate-400 leading-none mt-0.5">{pageInfo.desc}</p>
            </div>
          </div>

          {/* Right */}
          <div className="flex items-center gap-2">
            {/* System status */}
            <div className="hidden sm:flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-100 px-3 py-1.5">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-medium text-emerald-700">System Active</span>
            </div>

            {/* Active contacts */}
            <div className="hidden md:flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-100 px-3 py-1.5">
              <Users size={11} className="text-blue-500" />
              <span className="text-xs font-medium text-blue-700">{activeContacts} active</span>
            </div>

            {/* Daily limit */}
            <div className="flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-100 px-3 py-1.5">
              <Activity size={11} className="text-indigo-500" />
              <span className="text-xs font-medium text-indigo-700">
                {sentToday}/50 today
              </span>
            </div>

            {/* README quick access */}
            <button
              onClick={() => navigate('readme')}
              className={`hidden sm:flex h-8 w-8 items-center justify-center rounded-full transition-all border ${
                currentPage === 'readme'
                  ? 'bg-teal-600 text-white border-teal-600 shadow-md'
                  : 'bg-teal-50 text-teal-600 border-teal-200 hover:bg-teal-100'
              }`}
              title="Open README"
            >
              <BookOpen size={14} />
            </button>

            {/* Avatar → Settings */}
            <button
              onClick={() => navigate('settings')}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-xs font-bold text-white hover:scale-110 transition-transform shadow-md"
              title="Settings"
            >
              A
            </button>
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 p-4 lg:p-6">
          {renderPage()}
        </div>

        {/* Footer */}
        <footer className="border-t border-slate-100 bg-white px-6 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-5 w-5 items-center justify-center rounded bg-gradient-to-br from-indigo-500 to-purple-600">
              <Mail size={11} className="text-white" />
            </div>
            <span className="text-xs text-slate-400 font-medium">Email Automation System</span>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-400">
            <span>Gmail API + Google Sheets</span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline">Python + Jinja2</span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline">Limit: 50 emails/run</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('readme')}
              className="text-xs text-teal-600 hover:text-teal-700 font-medium flex items-center gap-1 hover:underline transition-colors"
            >
              <BookOpen size={11} />
              README
            </button>
            <div className="flex items-center gap-1.5">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-slate-400">v1.0.0</span>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
