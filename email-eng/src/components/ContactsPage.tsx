import { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Plus,
  Upload,
  Download,
  Trash2,
  Edit3,
  X,
  Check,
  ChevronDown,
  ChevronUp,
  Users,
  AlertCircle,
  CheckCircle,
  FileSpreadsheet,
  RefreshCw,
  Mail,
  Building2,
  User,
  Tag,
} from 'lucide-react';
import { Contact } from '../types';

interface ContactsPageProps {
  contacts: Contact[];
  addContact: (contact: Omit<Contact, 'id'>) => void;
  updateContact: (id: string, data: Partial<Contact>) => void;
  deleteContacts: (ids: string[]) => void;
  importContacts: (contacts: Omit<Contact, 'id'>[]) => void;
}

const statusColors: Record<string, string> = {
  Active: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  Inactive: 'bg-slate-100 text-slate-600 border-slate-200',
  Sent: 'bg-blue-100 text-blue-700 border-blue-200',
  Error: 'bg-red-100 text-red-700 border-red-200',
  Bounced: 'bg-amber-100 text-amber-700 border-amber-200',
};

const statusIcons: Record<string, React.ReactNode> = {
  Active: <CheckCircle className="h-3 w-3" />,
  Inactive: <AlertCircle className="h-3 w-3" />,
  Sent: <Mail className="h-3 w-3" />,
  Error: <X className="h-3 w-3" />,
  Bounced: <AlertCircle className="h-3 w-3" />,
};

type SortField = 'name' | 'email' | 'company' | 'status';
type SortDir = 'asc' | 'desc';

const emptyContact: Omit<Contact, 'id'> = {
  email: '',
  name: '',
  company: '',
  status: 'Active',
  customField: '',
};

// Simulated Google Sheets data
const googleSheetsData: Omit<Contact, 'id'>[] = [
  { email: 'james.wilson@megacorp.com', name: 'James Wilson', company: 'MegaCorp', status: 'Active', customField: 'VP Engineering' },
  { email: 'olivia.chen@webagency.com', name: 'Olivia Chen', company: 'WebAgency', status: 'Active', customField: 'Art Director' },
  { email: 'ethan.brooks@dataflow.io', name: 'Ethan Brooks', company: 'DataFlow', status: 'Active', customField: 'Lead Analyst' },
  { email: 'sophia.turner@edutech.com', name: 'Sophia Turner', company: 'EduTech', status: 'Inactive', customField: 'Content Manager' },
  { email: 'noah.harris@robotics.ai', name: 'Noah Harris', company: 'Robotics AI', status: 'Active', customField: 'Research Lead' },
  { email: 'emma.scott@retailpro.com', name: 'Emma Scott', company: 'RetailPro', status: 'Active', customField: 'Operations Manager' },
];

export default function ContactsPage({
  contacts,
  addContact,
  updateContact,
  deleteContacts,
  importContacts,
}: ContactsPageProps) {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<Contact>>({});
  const [newContact, setNewContact] = useState<Omit<Contact, 'id'>>(emptyContact);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Filter and sort contacts
  const filteredContacts = useMemo(() => {
    let result = [...contacts];

    if (search) {
      const s = search.toLowerCase();
      result = result.filter(
        c =>
          c.name.toLowerCase().includes(s) ||
          c.email.toLowerCase().includes(s) ||
          c.company.toLowerCase().includes(s) ||
          (c.customField?.toLowerCase().includes(s))
      );
    }

    if (filterStatus !== 'all') {
      result = result.filter(c => c.status === filterStatus);
    }

    result.sort((a, b) => {
      const aVal = a[sortField]?.toLowerCase() ?? '';
      const bVal = b[sortField]?.toLowerCase() ?? '';
      return sortDir === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    });

    return result;
  }, [contacts, search, filterStatus, sortField, sortDir]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: contacts.length };
    contacts.forEach(c => {
      counts[c.status] = (counts[c.status] || 0) + 1;
    });
    return counts;
  }, [contacts]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ChevronDown className="h-3 w-3 text-slate-300" />;
    return sortDir === 'asc' ? (
      <ChevronUp className="h-3 w-3 text-indigo-500" />
    ) : (
      <ChevronDown className="h-3 w-3 text-indigo-500" />
    );
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredContacts.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredContacts.map(c => c.id)));
    }
  };

  const handleAdd = () => {
    if (!newContact.email || !newContact.name) return;
    addContact(newContact);
    setNewContact(emptyContact);
    setShowAddModal(false);
  };

  const startEdit = (contact: Contact) => {
    setEditingId(contact.id);
    setEditData({ name: contact.name, email: contact.email, company: contact.company, status: contact.status, customField: contact.customField });
  };

  const saveEdit = () => {
    if (editingId) {
      updateContact(editingId, editData);
      setEditingId(null);
      setEditData({});
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditData({});
  };

  const handleDelete = () => {
    deleteContacts(Array.from(selectedIds));
    setSelectedIds(new Set());
    setShowDeleteConfirm(false);
  };

  const handleImport = () => {
    setImporting(true);
    setImportProgress(0);

    const totalSteps = 6;
    let step = 0;

    const interval = setInterval(() => {
      step++;
      setImportProgress(Math.round((step / totalSteps) * 100));

      if (step >= totalSteps) {
        clearInterval(interval);
        importContacts(googleSheetsData);
        setTimeout(() => {
          setImporting(false);
          setShowImportModal(false);
        }, 500);
      }
    }, 400);
  };

  const exportCSV = () => {
    const headers = ['Email', 'Name', 'Company', 'Status', 'Role', 'Last Sent'];
    const rows = filteredContacts.map(c => [
      c.email,
      c.name,
      c.company,
      c.status,
      c.customField || '',
      c.lastSent || '',
    ]);
    const csv = [headers, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `contacts_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Contact Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Import from Google Sheets, filter, edit and manage recipients
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowImportModal(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-700"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Import from Google Sheets
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Add Contact
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[
          { label: 'Total', value: statusCounts.all || 0, color: 'bg-slate-100 text-slate-700', key: 'all' },
          { label: 'Active', value: statusCounts.Active || 0, color: 'bg-emerald-100 text-emerald-700', key: 'Active' },
          { label: 'Sent', value: statusCounts.Sent || 0, color: 'bg-blue-100 text-blue-700', key: 'Sent' },
          { label: 'Errors', value: statusCounts.Error || 0, color: 'bg-red-100 text-red-700', key: 'Error' },
          { label: 'Inactive', value: statusCounts.Inactive || 0, color: 'bg-amber-100 text-amber-700', key: 'Inactive' },
        ].map(stat => (
          <button
            key={stat.key}
            onClick={() => setFilterStatus(filterStatus === stat.key ? 'all' : stat.key)}
            className={`rounded-xl border p-3 text-left transition hover:shadow-md ${
              filterStatus === stat.key
                ? 'border-indigo-300 bg-indigo-50 ring-2 ring-indigo-200'
                : 'border-slate-200 bg-white'
            }`}
          >
            <div className="text-xs font-medium text-slate-500">{stat.label}</div>
            <div className="mt-1 text-xl font-bold text-slate-900">{stat.value}</div>
          </button>
        ))}
      </div>

      {/* Search and Actions Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, email, company..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm transition focus:border-indigo-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Filter dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowFilterDropdown(!showFilterDropdown)}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition ${
              filterStatus !== 'all'
                ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Filter className="h-4 w-4" />
            Filter
            {filterStatus !== 'all' && (
              <span className="rounded-full bg-indigo-600 px-1.5 py-0.5 text-xs text-white">1</span>
            )}
          </button>
          {showFilterDropdown && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowFilterDropdown(false)} />
              <div className="absolute right-0 z-50 mt-1 w-48 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
                {['all', 'Active', 'Inactive', 'Sent', 'Error', 'Bounced'].map(s => (
                  <button
                    key={s}
                    onClick={() => { setFilterStatus(s); setShowFilterDropdown(false); }}
                    className={`flex w-full items-center gap-2 px-4 py-2 text-left text-sm transition ${
                      filterStatus === s ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {s === 'all' ? 'All statuses' : s}
                    {filterStatus === s && <Check className="ml-auto h-4 w-4" />}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Bulk actions */}
        {selectedIds.size > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-indigo-600">
              Selected: {selectedIds.size}
            </span>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-100"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          </div>
        )}

        <button
          onClick={exportCSV}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>

      {/* Contacts Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.size === filteredContacts.length && filteredContacts.length > 0}
                    onChange={toggleSelectAll}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                </th>
                {(
                  [
                    { field: 'name' as SortField, label: 'Contact' },
                    { field: 'email' as SortField, label: 'Email' },
                    { field: 'company' as SortField, label: 'Company' },
                    { field: 'status' as SortField, label: 'Status' },
                  ] as { field: SortField; label: string }[]
                ).map(col => (
                  <th
                    key={col.field}
                    className="cursor-pointer px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 transition hover:text-slate-700"
                    onClick={() => toggleSort(col.field)}
                  >
                    <div className="flex items-center gap-1">
                      {col.label}
                      <SortIcon field={col.field} />
                    </div>
                  </th>
                ))}
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Role
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Last Sent
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredContacts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <Users className="mx-auto h-12 w-12 text-slate-300" />
                    <p className="mt-3 text-sm font-medium text-slate-500">No contacts found</p>
                    <p className="mt-1 text-xs text-slate-400">
                      Try adjusting your filters or add new contacts
                    </p>
                  </td>
                </tr>
              ) : (
                filteredContacts.map(contact => (
                  <tr
                    key={contact.id}
                    className={`transition ${
                      selectedIds.has(contact.id)
                        ? 'bg-indigo-50/50'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(contact.id)}
                        onChange={() => toggleSelect(contact.id)}
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                    </td>

                    {/* Name */}
                    <td className="px-4 py-3">
                      {editingId === contact.id ? (
                        <input
                          value={editData.name || ''}
                          onChange={e => setEditData({ ...editData, name: e.target.value })}
                          className="w-full rounded border border-indigo-300 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
                        />
                      ) : (
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 text-xs font-bold text-white">
                            {contact.name.charAt(0)}
                          </div>
                          <span className="text-sm font-medium text-slate-900">{contact.name}</span>
                        </div>
                      )}
                    </td>

                    {/* Email */}
                    <td className="px-4 py-3">
                      {editingId === contact.id ? (
                        <input
                          value={editData.email || ''}
                          onChange={e => setEditData({ ...editData, email: e.target.value })}
                          className="w-full rounded border border-indigo-300 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
                        />
                      ) : (
                        <span className="text-sm text-slate-600">{contact.email}</span>
                      )}
                    </td>

                    {/* Company */}
                    <td className="px-4 py-3">
                      {editingId === contact.id ? (
                        <input
                          value={editData.company || ''}
                          onChange={e => setEditData({ ...editData, company: e.target.value })}
                          className="w-full rounded border border-indigo-300 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
                        />
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <Building2 className="h-3.5 w-3.5 text-slate-400" />
                          <span className="text-sm text-slate-600">{contact.company}</span>
                        </div>
                      )}
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3">
                      {editingId === contact.id ? (
                        <select
                          value={editData.status || 'Active'}
                          onChange={e => setEditData({ ...editData, status: e.target.value as Contact['status'] })}
                          className="rounded border border-indigo-300 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
                        >
                          {['Active', 'Inactive', 'Sent', 'Error', 'Bounced'].map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium ${
                            statusColors[contact.status]
                          }`}
                        >
                          {statusIcons[contact.status]}
                          {contact.status}
                        </span>
                      )}
                    </td>

                    {/* Custom Field */}
                    <td className="px-4 py-3">
                      {editingId === contact.id ? (
                        <input
                          value={editData.customField || ''}
                          onChange={e => setEditData({ ...editData, customField: e.target.value })}
                          className="w-full rounded border border-indigo-300 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
                        />
                      ) : (
                        <span className="text-sm text-slate-500">{contact.customField || '—'}</span>
                      )}
                    </td>

                    {/* Last Sent */}
                    <td className="px-4 py-3">
                      <span className="text-xs text-slate-400">{contact.lastSent || '—'}</span>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3 text-right">
                      {editingId === contact.id ? (
                        <div className="flex justify-end gap-1">
                          <button
                            onClick={saveEdit}
                            className="rounded-lg p-1.5 text-emerald-600 transition hover:bg-emerald-50"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="rounded-lg p-1.5 text-red-500 transition hover:bg-red-50"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => startEdit(contact)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-3">
          <span className="text-sm text-slate-500">
            Showing {filteredContacts.length} of {contacts.length} contacts
          </span>
          {filterStatus !== 'all' && (
            <button
              onClick={() => setFilterStatus('all')}
              className="text-sm font-medium text-indigo-600 transition hover:text-indigo-700"
            >
              Clear filter
            </button>
          )}
        </div>
      </div>

      {/* Google Sheets Info */}
      <div className="rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 p-5">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
            <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-emerald-900">Google Sheets Integration</h3>
            <p className="mt-1 text-sm text-emerald-700">
              The system reads data from a spreadsheet with the format:{' '}
              <code className="rounded bg-emerald-100 px-1.5 py-0.5 text-xs font-mono">Email | Name | Company | Status</code>.
              To connect, configure the Google Sheets API and enter your Spreadsheet ID in Settings.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">gspread</span>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">OAuth 2.0</span>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">Auto-sync</span>
            </div>
          </div>
        </div>
      </div>

      {/* Add Contact Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Add Contact</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                  <User className="h-3.5 w-3.5" /> Full Name *
                </label>
                <input
                  value={newContact.name}
                  onChange={e => setNewContact({ ...newContact, name: e.target.value })}
                  placeholder="John Smith"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm transition focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
              </div>
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                  <Mail className="h-3.5 w-3.5" /> Email *
                </label>
                <input
                  type="email"
                  value={newContact.email}
                  onChange={e => setNewContact({ ...newContact, email: e.target.value })}
                  placeholder="john@company.com"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm transition focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
              </div>
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                  <Building2 className="h-3.5 w-3.5" /> Company
                </label>
                <input
                  value={newContact.company}
                  onChange={e => setNewContact({ ...newContact, company: e.target.value })}
                  placeholder="TechCorp"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm transition focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
              </div>
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                  <Tag className="h-3.5 w-3.5" /> Role / Position
                </label>
                <input
                  value={newContact.customField}
                  onChange={e => setNewContact({ ...newContact, customField: e.target.value })}
                  placeholder="CTO"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm transition focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
              </div>
              <div>
                <label className="mb-1 text-sm font-medium text-slate-700">Status</label>
                <select
                  value={newContact.status}
                  onChange={e => setNewContact({ ...newContact, status: e.target.value as Contact['status'] })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm transition focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                >
                  {['Active', 'Inactive'].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAdd}
                disabled={!newContact.email || !newContact.name}
                className="flex-1 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50"
              >
                Add Contact
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import from Google Sheets Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
                  <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">Import from Google Sheets</h2>
              </div>
              <button
                onClick={() => { setShowImportModal(false); setImporting(false); }}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!importing ? (
              <>
                <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <h3 className="text-sm font-semibold text-slate-700">Connection Configuration</h3>
                  <div className="mt-3 space-y-3">
                    <div>
                      <label className="mb-1 text-xs font-medium text-slate-500">Spreadsheet ID</label>
                      <input
                        value="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms"
                        readOnly
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-mono text-slate-600"
                      />
                    </div>
                    <div>
                      <label className="mb-1 text-xs font-medium text-slate-500">Sheet Name</label>
                      <input
                        value="Contacts"
                        readOnly
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                  <h3 className="text-sm font-semibold text-emerald-800">Preview (6 records)</h3>
                  <div className="mt-2 overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="text-left text-emerald-600">
                          <th className="pb-1 pr-3">Email</th>
                          <th className="pb-1 pr-3">Name</th>
                          <th className="pb-1 pr-3">Company</th>
                          <th className="pb-1">Status</th>
                        </tr>
                      </thead>
                      <tbody className="text-emerald-800">
                        {googleSheetsData.slice(0, 3).map((c, i) => (
                          <tr key={i}>
                            <td className="pr-3 py-0.5">{c.email}</td>
                            <td className="pr-3 py-0.5">{c.name}</td>
                            <td className="pr-3 py-0.5">{c.company}</td>
                            <td className="py-0.5">{c.status}</td>
                          </tr>
                        ))}
                        <tr>
                          <td colSpan={4} className="py-0.5 text-emerald-500">...and 3 more records</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="mt-6 flex gap-3">
                  <button
                    onClick={() => setShowImportModal(false)}
                    className="flex-1 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleImport}
                    className="flex-1 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700"
                  >
                    <Upload className="mr-2 inline h-4 w-4" />
                    Import
                  </button>
                </div>
              </>
            ) : (
              <div className="mt-6">
                <div className="flex items-center gap-3">
                  <RefreshCw className="h-5 w-5 animate-spin text-emerald-600" />
                  <span className="text-sm font-medium text-slate-700">Importing data...</span>
                </div>
                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Progress</span>
                    <span className="font-medium text-emerald-600">{importProgress}%</span>
                  </div>
                  <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600 transition-all duration-300"
                      style={{ width: `${importProgress}%` }}
                    />
                  </div>
                  <div className="mt-3 space-y-1.5 text-xs text-slate-500">
                    {importProgress >= 17 && <div className="flex items-center gap-2"><Check className="h-3 w-3 text-emerald-500" /> Connecting to Google Sheets API</div>}
                    {importProgress >= 33 && <div className="flex items-center gap-2"><Check className="h-3 w-3 text-emerald-500" /> Authenticating (OAuth 2.0)</div>}
                    {importProgress >= 50 && <div className="flex items-center gap-2"><Check className="h-3 w-3 text-emerald-500" /> Reading spreadsheet data</div>}
                    {importProgress >= 67 && <div className="flex items-center gap-2"><Check className="h-3 w-3 text-emerald-500" /> Validating email addresses</div>}
                    {importProgress >= 83 && <div className="flex items-center gap-2"><Check className="h-3 w-3 text-emerald-500" /> Removing duplicates</div>}
                    {importProgress >= 100 && <div className="flex items-center gap-2"><Check className="h-3 w-3 text-emerald-500" /> Import complete: 6 records added</div>}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex justify-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                <Trash2 className="h-6 w-6 text-red-600" />
              </div>
            </div>
            <h3 className="mt-4 text-center text-lg font-bold text-slate-900">Delete Contacts?</h3>
            <p className="mt-2 text-center text-sm text-slate-500">
              {selectedIds.size} contact(s) will be permanently deleted. This action cannot be undone.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
