import { useState, useMemo } from 'react';
import {
  FileText, Download, Search, Filter, CheckCircle,
  XCircle, RefreshCw, Calendar, Mail, Building2, BarChart3,
  TrendingUp, AlertTriangle, Clock, ChevronDown, ChevronUp,
  Eye, X
} from 'lucide-react';
import { SendLog, CampaignSummary } from '../types';

interface LogsPageProps {
  logs: SendLog[];
  campaigns: CampaignSummary[];
}

type SortField = 'sentAt' | 'name' | 'email' | 'company' | 'template' | 'status';
type SortDir = 'asc' | 'desc';

const STATUS_LABELS: Record<string, { label: string; icon: React.ReactNode; bg: string; text: string }> = {
  sent: { label: 'Sent', icon: <CheckCircle size={13} />, bg: 'bg-emerald-100', text: 'text-emerald-700' },
  error: { label: 'Error', icon: <XCircle size={13} />, bg: 'bg-red-100', text: 'text-red-700' },
  pending: { label: 'Queued', icon: <Clock size={13} />, bg: 'bg-amber-100', text: 'text-amber-700' },
};

export default function LogsPage({ logs, campaigns }: LogsPageProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'sent' | 'error'>('all');
  const [templateFilter, setTemplateFilter] = useState('all');
  const [sortField, setSortField] = useState<SortField>('sentAt');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [detailLog, setDetailLog] = useState<SendLog | null>(null);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Unique templates for filter
  const templateOptions = useMemo(() => {
    const set = new Set(logs.map(l => l.template));
    return Array.from(set);
  }, [logs]);

  // Filtered + sorted logs
  const filtered = useMemo(() => {
    let res = [...logs];
    if (search.trim()) {
      const q = search.toLowerCase();
      res = res.filter(l =>
        l.name.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.company.toLowerCase().includes(q) ||
        l.template.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== 'all') res = res.filter(l => l.status === statusFilter);
    if (templateFilter !== 'all') res = res.filter(l => l.template === templateFilter);
    if (dateFrom) res = res.filter(l => l.sentAt >= dateFrom);
    if (dateTo) res = res.filter(l => l.sentAt <= dateTo + ' 23:59:59');

    res.sort((a, b) => {
      const av = a[sortField] ?? '';
      const bv = b[sortField] ?? '';
      if (sortDir === 'asc') return av < bv ? -1 : av > bv ? 1 : 0;
      return av > bv ? -1 : av < bv ? 1 : 0;
    });
    return res;
  }, [logs, search, statusFilter, templateFilter, dateFrom, dateTo, sortField, sortDir]);

  const allSelected = filtered.length > 0 && filtered.every(l => selectedIds.has(l.id));
  const toggleAll = () => {
    if (allSelected) setSelectedIds(new Set());
    else setSelectedIds(new Set(filtered.map(l => l.id)));
  };
  const toggleOne = (id: string) => {
    const next = new Set(selectedIds);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelectedIds(next);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('desc'); }
  };

  // CSV Export
  const exportCSV = (data: SendLog[], filename = 'email_logs.csv') => {
    const BOM = '\uFEFF';
    const header = 'ID,Email,Name,Company,Template,Status,Error,Sent At';
    const rows = data.map(l =>
      [l.id, l.email, l.name, l.company, l.template,
        l.status === 'sent' ? 'Sent' : 'Error',
        l.errorMessage || '',
        l.sentAt
      ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')
    );
    const blob = new Blob([BOM + header + '\n' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  };

  const exportAll = () => exportCSV(filtered, `email_logs_${new Date().toISOString().slice(0, 10)}.csv`);
  const exportSelected = () => exportCSV(filtered.filter(l => selectedIds.has(l.id)), 'selected_logs.csv');

  // Stats
  const totalSent = logs.filter(l => l.status === 'sent').length;
  const totalError = logs.filter(l => l.status === 'error').length;
  const successRate = logs.length > 0 ? Math.round((totalSent / logs.length) * 100) : 0;

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ChevronDown size={13} className="text-slate-300" />;
    return sortDir === 'asc' ? <ChevronUp size={13} className="text-indigo-500" /> : <ChevronDown size={13} className="text-indigo-500" />;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <FileText className="text-indigo-600" size={26} />
            Send Logs
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Complete history of all email campaigns with detailed statistics
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {selectedIds.size > 0 && (
            <button
              onClick={exportSelected}
              className="flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100 transition-colors"
            >
              <Download size={15} />
              Export ({selectedIds.size})
            </button>
          )}
          <button
            onClick={exportAll}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
          >
            <Download size={15} />
            Download CSV
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Total Records', value: logs.length, icon: <FileText size={20} />, color: 'indigo', sub: 'in database' },
          { label: 'Sent', value: totalSent, icon: <CheckCircle size={20} />, color: 'emerald', sub: 'successfully' },
          { label: 'Errors', value: totalError, icon: <XCircle size={20} />, color: 'red', sub: 'failed' },
          { label: 'Success Rate', value: `${successRate}%`, icon: <TrendingUp size={20} />, color: 'violet', sub: 'deliverability' },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className={`rounded-lg p-2 bg-${s.color}-50 text-${s.color}-600`}>
                {s.icon}
              </div>
              <span className="text-xs text-slate-400">{s.sub}</span>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-800">{s.value}</p>
            <p className="text-sm text-slate-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Campaign History */}
      <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-800 flex items-center gap-2">
            <BarChart3 size={18} className="text-indigo-500" />
            Campaign History
          </h2>
          <button
            onClick={() => exportCSV(
              campaigns.flatMap(c => logs.filter(l => l.template === c.template)),
              'campaigns.csv'
            )}
            className="flex items-center gap-1 text-xs text-slate-500 hover:text-indigo-600 transition-colors"
          >
            <Download size={13} /> CSV
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left py-2 pr-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                <th className="text-left py-2 pr-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Template</th>
                <th className="text-right py-2 pr-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Total</th>
                <th className="text-right py-2 pr-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Sent</th>
                <th className="text-right py-2 pr-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Errors</th>
                <th className="text-right py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">Success</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((c) => {
                const rate = c.total > 0 ? Math.round((c.sent / c.total) * 100) : 0;
                return (
                  <tr key={c.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="py-3 pr-4">
                      <span className="flex items-center gap-1.5 text-slate-600">
                        <Calendar size={13} className="text-slate-400" />
                        {c.date}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-slate-700 font-medium">{c.template}</td>
                    <td className="py-3 pr-4 text-right text-slate-600">{c.total}</td>
                    <td className="py-3 pr-4 text-right">
                      <span className="text-emerald-600 font-medium">{c.sent}</span>
                    </td>
                    <td className="py-3 pr-4 text-right">
                      <span className={c.errors > 0 ? 'text-red-500 font-medium' : 'text-slate-400'}>{c.errors}</span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-16 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${rate >= 90 ? 'bg-emerald-500' : rate >= 70 ? 'bg-amber-500' : 'bg-red-500'}`}
                            style={{ width: `${rate}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-slate-600 w-8 text-right">{rate}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {campaigns.length === 0 && (
                <tr><td colSpan={6} className="py-8 text-center text-slate-400">No campaign data available</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Logs */}
      <div className="rounded-xl border border-slate-100 bg-white shadow-sm">
        {/* Toolbar */}
        <div className="border-b border-slate-100 p-4 space-y-3">
          <div className="flex flex-wrap gap-3 items-center justify-between">
            <div className="relative flex-1 min-w-48">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by name, email, company..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300"
              />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="flex gap-2">
              {/* Status filter pills */}
              {(['all', 'sent', 'error'] as const).map(s => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    statusFilter === s
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {s === 'all' ? 'All' : s === 'sent' ? '✓ Sent' : '✗ Errors'}
                </button>
              ))}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  showFilters ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Filter size={13} />
                Filters
              </button>
            </div>
          </div>

          {/* Extended filters */}
          {showFilters && (
            <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-50">
              <div>
                <label className="block text-xs text-slate-500 mb-1">Template</label>
                <select
                  value={templateFilter}
                  onChange={e => setTemplateFilter(e.target.value)}
                  className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white"
                >
                  <option value="all">All templates</option>
                  {templateOptions.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Date from</label>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={e => setDateFrom(e.target.value)}
                  className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Date to</label>
                <input
                  type="date"
                  value={dateTo}
                  onChange={e => setDateTo(e.target.value)}
                  className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={() => { setSearch(''); setStatusFilter('all'); setTemplateFilter('all'); setDateFrom(''); setDateTo(''); }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
                >
                  <RefreshCw size={12} />
                  Reset
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Found: <strong className="text-slate-700">{filtered.length}</strong> of {logs.length}</span>
            {selectedIds.size > 0 && (
              <span className="text-indigo-600">Selected: {selectedIds.size}</span>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left w-10">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleAll}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                </th>
                <th className="px-4 py-3 text-left">
                  <button onClick={() => handleSort('status')} className="flex items-center gap-1 text-xs font-semibold text-slate-500 uppercase tracking-wider hover:text-slate-800">
                    Status <SortIcon field="status" />
                  </button>
                </th>
                <th className="px-4 py-3 text-left">
                  <button onClick={() => handleSort('name')} className="flex items-center gap-1 text-xs font-semibold text-slate-500 uppercase tracking-wider hover:text-slate-800">
                    Recipient <SortIcon field="name" />
                  </button>
                </th>
                <th className="px-4 py-3 text-left">
                  <button onClick={() => handleSort('email')} className="flex items-center gap-1 text-xs font-semibold text-slate-500 uppercase tracking-wider hover:text-slate-800">
                    Email <SortIcon field="email" />
                  </button>
                </th>
                <th className="px-4 py-3 text-left hidden md:table-cell">
                  <button onClick={() => handleSort('company')} className="flex items-center gap-1 text-xs font-semibold text-slate-500 uppercase tracking-wider hover:text-slate-800">
                    Company <SortIcon field="company" />
                  </button>
                </th>
                <th className="px-4 py-3 text-left hidden lg:table-cell">
                  <button onClick={() => handleSort('template')} className="flex items-center gap-1 text-xs font-semibold text-slate-500 uppercase tracking-wider hover:text-slate-800">
                    Template <SortIcon field="template" />
                  </button>
                </th>
                <th className="px-4 py-3 text-left">
                  <button onClick={() => handleSort('sentAt')} className="flex items-center gap-1 text-xs font-semibold text-slate-500 uppercase tracking-wider hover:text-slate-800">
                    Time <SortIcon field="sentAt" />
                  </button>
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Details
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((log) => {
                const s = STATUS_LABELS[log.status] || STATUS_LABELS.sent;
                return (
                  <tr key={log.id} className={`hover:bg-slate-50 transition-colors ${selectedIds.has(log.id) ? 'bg-indigo-50/40' : ''}`}>
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(log.id)}
                        onChange={() => toggleOne(log.id)}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${s.bg} ${s.text}`}>
                        {s.icon}
                        {s.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 text-xs font-bold text-white shrink-0">
                          {log.name.charAt(0)}
                        </div>
                        <span className="font-medium text-slate-700">{log.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      <span className="flex items-center gap-1">
                        <Mail size={12} className="text-slate-300" />
                        {log.email}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 hidden md:table-cell">
                      <span className="flex items-center gap-1">
                        <Building2 size={12} className="text-slate-300" />
                        {log.company}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-full">{log.template}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-400 text-xs">
                      <span className="flex items-center gap-1">
                        <Clock size={11} />
                        {log.sentAt}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => setDetailLog(log)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                        title="View details"
                      >
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-16 text-center">
                    <FileText size={40} className="mx-auto text-slate-200 mb-3" />
                    <p className="text-slate-400 font-medium">No records found</p>
                    <p className="text-slate-300 text-sm mt-1">Try changing the filters</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Error Analysis */}
      {totalError > 0 && (
        <div className="rounded-xl border border-red-100 bg-red-50 p-5">
          <h3 className="font-semibold text-red-800 flex items-center gap-2 mb-3">
            <AlertTriangle size={18} />
            Error Analysis
          </h3>
          <div className="grid gap-2">
            {(() => {
              const errorMap: Record<string, number> = {};
              logs.filter(l => l.status === 'error' && l.errorMessage).forEach(l => {
                errorMap[l.errorMessage!] = (errorMap[l.errorMessage!] || 0) + 1;
              });
              return Object.entries(errorMap).map(([err, cnt]) => (
                <div key={err} className="flex items-center justify-between bg-white rounded-lg px-4 py-2 text-sm">
                  <span className="text-red-700">{err}</span>
                  <span className="font-bold text-red-500 bg-red-100 px-2 py-0.5 rounded-full text-xs">{cnt}</span>
                </div>
              ));
            })()}
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4" onClick={() => setDetailLog(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-800">Send Details</h3>
              <button onClick={() => setDetailLog(null)} className="p-2 rounded-lg hover:bg-slate-100 transition-colors">
                <X size={18} className="text-slate-500" />
              </button>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Record ID', value: detailLog.id, icon: <FileText size={14} /> },
                { label: 'Recipient', value: detailLog.name, icon: null },
                { label: 'Email', value: detailLog.email, icon: <Mail size={14} /> },
                { label: 'Company', value: detailLog.company, icon: <Building2 size={14} /> },
                { label: 'Template', value: detailLog.template, icon: null },
                { label: 'Sent At', value: detailLog.sentAt, icon: <Clock size={14} /> },
              ].map(({ label, value, icon }) => (
                <div key={label} className="flex items-start gap-3 py-2 border-b border-slate-50 last:border-0">
                  <div className="w-28 shrink-0 text-xs text-slate-400 font-medium pt-0.5">{label}</div>
                  <div className="flex items-center gap-1.5 text-sm text-slate-700">
                    {icon && <span className="text-slate-400">{icon}</span>}
                    <span>{value}</span>
                  </div>
                </div>
              ))}
              <div className="flex items-start gap-3 py-2 border-b border-slate-50">
                <div className="w-28 shrink-0 text-xs text-slate-400 font-medium pt-0.5">Status</div>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_LABELS[detailLog.status].bg} ${STATUS_LABELS[detailLog.status].text}`}>
                  {STATUS_LABELS[detailLog.status].icon}
                  {STATUS_LABELS[detailLog.status].label}
                </span>
              </div>
              {detailLog.errorMessage && (
                <div className="flex items-start gap-3 py-2">
                  <div className="w-28 shrink-0 text-xs text-slate-400 font-medium pt-0.5">Error</div>
                  <div className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 flex-1">
                    {detailLog.errorMessage}
                  </div>
                </div>
              )}
            </div>
            <div className="mt-5 flex gap-2">
              <button
                onClick={() => { exportCSV([detailLog], `log_${detailLog.id}.csv`); }}
                className="flex-1 flex items-center justify-center gap-2 rounded-lg border border-slate-200 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <Download size={14} />
                Download Record
              </button>
              <button onClick={() => setDetailLog(null)} className="flex-1 rounded-lg bg-indigo-600 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
