import {
  Users,
  UserCheck,
  Send,
  AlertTriangle,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  Mail,
  ArrowRight,
  Zap,
  Shield,
  FileText,
  Play,
  Settings,
  Activity,
  BookOpen,
} from 'lucide-react';
import { DashboardStats, CampaignSummary } from '../types';
import { PageType } from '../types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

interface DashboardProps {
  stats: DashboardStats;
  onNavigate?: (page: PageType) => void;
}

const COLORS = ['#6366f1', '#ef4444', '#f59e0b', '#10b981', '#8b5cf6'];

const steps = [
  {
    icon: <FileText size={18} className="text-blue-500" />,
    bg: 'bg-blue-50',
    num: '01',
    title: 'Google Sheets',
    desc: 'Contact spreadsheet: Email | Name | Company | Status',
  },
  {
    icon: <Mail size={18} className="text-violet-500" />,
    bg: 'bg-violet-50',
    num: '02',
    title: 'HTML Template',
    desc: 'Jinja2 template with {{name}}, {{company}}, {{custom_field}}',
  },
  {
    icon: <Shield size={18} className="text-emerald-500" />,
    bg: 'bg-emerald-50',
    num: '03',
    title: 'Gmail API',
    desc: 'OAuth 2.0 authorization, sending without SMTP, 5–10 sec delay',
  },
  {
    icon: <Activity size={18} className="text-amber-500" />,
    bg: 'bg-amber-50',
    num: '04',
    title: 'Logs & Reports',
    desc: 'Write statuses back to Sheets, CSV log, admin email report',
  },
];

export default function Dashboard({ stats, onNavigate }: DashboardProps) {
  const nav = (page: PageType) => onNavigate?.(page);

  const statCards = [
    {
      label: 'Total Contacts',
      value: stats.totalContacts,
      sub: 'in database',
      icon: <Users size={22} />,
      color: 'from-blue-500 to-blue-600',
      bgLight: 'bg-blue-50',
      textColor: 'text-blue-600',
      ring: 'ring-blue-100',
      page: 'contacts' as PageType,
    },
    {
      label: 'Active',
      value: stats.activeContacts,
      sub: 'ready to send',
      icon: <UserCheck size={22} />,
      color: 'from-emerald-500 to-emerald-600',
      bgLight: 'bg-emerald-50',
      textColor: 'text-emerald-600',
      ring: 'ring-emerald-100',
      page: 'contacts' as PageType,
    },
    {
      label: 'Sent',
      value: stats.totalSent,
      sub: 'total all time',
      icon: <Send size={22} />,
      color: 'from-indigo-500 to-indigo-600',
      bgLight: 'bg-indigo-50',
      textColor: 'text-indigo-600',
      ring: 'ring-indigo-100',
      page: 'logs' as PageType,
    },
    {
      label: 'Errors',
      value: stats.totalErrors,
      sub: 'require attention',
      icon: <AlertTriangle size={22} />,
      color: 'from-red-500 to-red-600',
      bgLight: 'bg-red-50',
      textColor: 'text-red-600',
      ring: 'ring-red-100',
      page: 'logs' as PageType,
    },
  ];

  const chartData = stats.recentCampaigns.map(c => ({
    name: c.date.slice(5),
    Sent: c.sent,
    Errors: c.errors,
  }));

  const pieData = [
    { name: 'Delivered', value: stats.totalSent || 1 },
    { name: 'Errors', value: stats.totalErrors || 0 },
  ];

  const quickActions = [
    {
      icon: <Play size={18} />,
      label: 'Launch Campaign',
      desc: 'Send emails to active contacts',
      color: 'from-indigo-500 to-purple-600',
      page: 'campaign' as PageType,
    },
    {
      icon: <Users size={18} />,
      label: 'Manage Contacts',
      desc: 'Add, import, filter recipients',
      color: 'from-blue-500 to-cyan-500',
      page: 'contacts' as PageType,
    },
    {
      icon: <FileText size={18} />,
      label: 'Template Editor',
      desc: 'HTML templates with personalization',
      color: 'from-violet-500 to-fuchsia-500',
      page: 'templates' as PageType,
    },
    {
      icon: <Settings size={18} />,
      label: 'API Settings',
      desc: 'Gmail, Google Sheets, configuration',
      color: 'from-slate-600 to-slate-700',
      page: 'settings' as PageType,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-violet-600 p-6 text-white shadow-lg">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-medium text-indigo-200">System active</span>
            </div>
            <h2 className="text-2xl font-bold">Email Automation System</h2>
            <p className="mt-1 text-sm text-indigo-200">
              Gmail API + Google Sheets + Jinja2 • Personalized email campaigns
            </p>
          </div>
          <button
            onClick={() => nav('campaign')}
            className="flex items-center gap-2 rounded-xl bg-white/20 backdrop-blur px-5 py-2.5 text-sm font-semibold hover:bg-white/30 transition-all border border-white/20 shrink-0"
          >
            <Zap size={16} />
            Launch Campaign
          </button>
        </div>
        {/* Decorative blobs */}
        <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/5" />
        <div className="absolute -right-4 -bottom-8 h-28 w-28 rounded-full bg-white/5" />
        <div className="absolute right-24 top-4 h-16 w-16 rounded-full bg-white/5" />
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card, i) => (
          <button
            key={i}
            onClick={() => nav(card.page)}
            className={`group relative overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 text-left ring-2 ring-transparent hover:${card.ring}`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  {card.label}
                </p>
                <p className="mt-2 text-3xl font-bold text-slate-800">{card.value}</p>
                <p className="mt-0.5 text-xs text-slate-400">{card.sub}</p>
              </div>
              <div className={`rounded-xl ${card.bgLight} p-3 ${card.textColor} transition-transform group-hover:scale-110`}>
                {card.icon}
              </div>
            </div>
            <div className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${card.color}`} />
            <ArrowRight size={14} className="absolute bottom-3 right-3 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Success Rate */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-indigo-500" />
            <h3 className="font-semibold text-slate-700">Delivery Rate</h3>
          </div>
          <div className="flex flex-col items-center">
            <div className="relative flex h-36 w-36 items-center justify-center">
              <svg className="h-36 w-36 -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="52" fill="none" stroke="#e2e8f0" strokeWidth="12" />
                <circle
                  cx="60" cy="60" r="52" fill="none"
                  stroke="url(#dashGrad)" strokeWidth="12" strokeLinecap="round"
                  strokeDasharray={`${(stats.successRate / 100) * 327} 327`}
                />
                <defs>
                  <linearGradient id="dashGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute text-center">
                <span className="text-3xl font-bold text-slate-800">{stats.successRate}%</span>
                <p className="text-[10px] text-slate-400 mt-0.5">success</p>
              </div>
            </div>
            <div className="mt-4 w-full space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-slate-500">
                  <CheckCircle2 size={12} className="text-emerald-500" /> Delivered
                </span>
                <span className="font-semibold text-slate-700">{stats.totalSent}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-slate-500">
                  <XCircle size={12} className="text-red-400" /> Errors
                </span>
                <span className="font-semibold text-slate-700">{stats.totalErrors}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-slate-500">
                  <Activity size={12} className="text-blue-400" /> Total
                </span>
                <span className="font-semibold text-slate-700">{stats.totalSent + stats.totalErrors}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <CheckCircle2 size={18} className="text-emerald-500" />
            <h3 className="font-semibold text-slate-700">Status Distribution</h3>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={pieData} cx="50%" cy="50%"
                innerRadius={45} outerRadius={70}
                paddingAngle={4} dataKey="value"
              >
                {pieData.map((_entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }}
              />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Bar Chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Clock size={18} className="text-amber-500" />
            <h3 className="font-semibold text-slate-700">Campaign History</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="#cbd5e1" />
              <YAxis tick={{ fontSize: 10 }} stroke="#cbd5e1" width={24} />
              <Tooltip
                contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }}
              />
              <Bar dataKey="Sent" fill="#6366f1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Errors" fill="#f87171" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-400">
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((action, i) => (
            <button
              key={i}
              onClick={() => nav(action.page)}
              className="group flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 text-left"
            >
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${action.color} text-white shadow-sm group-hover:scale-110 transition-transform`}>
                {action.icon}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-800 truncate">{action.label}</p>
                <p className="text-xs text-slate-400 truncate">{action.desc}</p>
              </div>
              <ArrowRight size={14} className="ml-auto shrink-0 text-slate-300 group-hover:text-slate-500 transition-colors" />
            </button>
          ))}
        </div>
      </div>

      {/* Recent Campaigns Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <Send size={16} className="text-indigo-500" />
            <h3 className="font-semibold text-slate-700">Recent Campaigns</h3>
          </div>
          <button
            onClick={() => nav('logs')}
            className="text-xs text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
          >
            All logs <ArrowRight size={12} />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs font-medium uppercase tracking-wider text-slate-400">
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Template</th>
                <th className="px-6 py-3">Sent</th>
                <th className="px-6 py-3">Errors</th>
                <th className="px-6 py-3">Progress</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {stats.recentCampaigns.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-sm text-slate-400">
                    <Mail size={32} className="mx-auto mb-2 text-slate-200" />
                    No campaigns yet. Launch your first one!
                  </td>
                </tr>
              ) : (
                stats.recentCampaigns.map((campaign: CampaignSummary) => {
                  const rate = campaign.total > 0
                    ? Math.round((campaign.sent / campaign.total) * 100)
                    : 0;
                  return (
                    <tr key={campaign.id} className="group transition-colors hover:bg-slate-50">
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">
                        {campaign.date}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="h-7 w-7 rounded-lg bg-indigo-50 flex items-center justify-center">
                            <Mail size={12} className="text-indigo-500" />
                          </div>
                          <span className="text-sm font-medium text-slate-800">{campaign.template}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-600">
                          <CheckCircle2 size={14} />
                          {campaign.sent}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1 text-sm font-semibold text-red-500">
                          <XCircle size={14} />
                          {campaign.errors}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all"
                              style={{ width: `${rate}%` }}
                            />
                          </div>
                          <span className="text-xs text-slate-400 w-8">{rate}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {campaign.errors === 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 border border-emerald-100">
                            <CheckCircle2 size={10} /> Success
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 border border-amber-100">
                            <AlertTriangle size={10} /> With errors
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* How it works */}
      <div>
        <div className="mb-3 flex items-center gap-2">
          <BookOpen size={16} className="text-slate-400" />
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
            How the system works
          </h3>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {steps.map((step, i) => (
            <div key={i} className="relative rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              {i < steps.length - 1 && (
                <ArrowRight size={16} className="absolute -right-2 top-1/2 -translate-y-1/2 z-10 text-slate-300 hidden xl:block" />
              )}
              <div className="flex items-start gap-3">
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${step.bg}`}>
                  {step.icon}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold text-slate-300">{step.num}</span>
                    <p className="text-sm font-semibold text-slate-800">{step.title}</p>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tech Stack Banner */}
      <div className="rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-50 via-purple-50 to-violet-50 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-white p-2.5 shadow-sm">
              <Mail size={20} className="text-indigo-500" />
            </div>
            <div>
              <h4 className="font-semibold text-slate-800">Python Backend</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Ready-to-run code: config.py + email_sender.py + Jinja2 templates
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {['gspread', 'google-auth', 'Jinja2', 'python-dotenv', 'Gmail API', 'OAuth 2.0'].map(tag => (
              <span
                key={tag}
                className="rounded-full bg-white px-3 py-1 text-xs font-medium text-indigo-600 shadow-sm border border-indigo-100"
              >
                {tag}
              </span>
            ))}
          </div>
          <button
            onClick={() => nav('settings')}
            className="flex items-center gap-2 rounded-lg bg-white border border-indigo-200 px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 transition-colors shrink-0 shadow-sm"
          >
            <Settings size={13} />
            View Code
          </button>
        </div>
      </div>
    </div>
  );
}
