import { useState, useMemo, useCallback } from 'react';
import {
  FileText, Plus, Edit3, Trash2, Eye, Copy, Code, Smartphone,
  Monitor, X, Save, Search, Tag,
  Palette, Mail, AlertCircle, Check, Maximize2, Minimize2
} from 'lucide-react';
import { EmailTemplate } from '../types';

interface TemplatesPageProps {
  templates: EmailTemplate[];
  updateTemplate: (id: string, data: Partial<EmailTemplate>) => void;
  addTemplate: (template: Omit<EmailTemplate, 'id' | 'createdAt'>) => void;
  deleteTemplate: (id: string) => void;
}

// Available template variables
const TEMPLATE_VARIABLES = [
  { key: '{{name}}', label: 'Full Name', preview: 'John Smith', color: 'bg-blue-100 text-blue-700' },
  { key: '{{company}}', label: 'Company', preview: 'TechCorp', color: 'bg-purple-100 text-purple-700' },
  { key: '{{custom_field}}', label: 'Extra field (role)', preview: 'CTO', color: 'bg-emerald-100 text-emerald-700' },
  { key: '{{email}}', label: 'Email', preview: 'john@techcorp.com', color: 'bg-amber-100 text-amber-700' },
];

function renderPreview(html: string): string {
  let result = html;
  TEMPLATE_VARIABLES.forEach(v => {
    result = result.split(v.key).join(`<span style="background:#dbeafe;color:#1e40af;padding:1px 6px;border-radius:4px;font-weight:600;">${v.preview}</span>`);
  });
  return result;
}

export default function TemplatesPage({ templates, updateTemplate, addTemplate, deleteTemplate }: TemplatesPageProps) {
  const [selectedId, setSelectedId] = useState<string | null>(templates[0]?.id || null);
  const [editMode, setEditMode] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [showCode, setShowCode] = useState(false);
  const [editSubject, setEditSubject] = useState('');
  const [editName, setEditName] = useState('');
  const [editHtml, setEditHtml] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [previewFullscreen, setPreviewFullscreen] = useState(false);
  const [copiedVar, setCopiedVar] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'preview' | 'variables' | 'info'>('preview');

  const selectedTemplate = useMemo(
    () => templates.find(t => t.id === selectedId) || null,
    [templates, selectedId]
  );

  const filteredTemplates = useMemo(
    () => templates.filter(t =>
      t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.subject.toLowerCase().includes(searchTerm.toLowerCase())
    ),
    [templates, searchTerm]
  );

  const startEdit = useCallback(() => {
    if (!selectedTemplate) return;
    setEditName(selectedTemplate.name);
    setEditSubject(selectedTemplate.subject);
    setEditHtml(selectedTemplate.htmlContent);
    setEditMode(true);
    setShowCode(true);
    setActiveTab('preview');
  }, [selectedTemplate]);

  const saveEdit = useCallback(() => {
    if (!selectedId) return;
    updateTemplate(selectedId, {
      name: editName,
      subject: editSubject,
      htmlContent: editHtml,
    });
    setEditMode(false);
  }, [selectedId, editName, editSubject, editHtml, updateTemplate]);

  const cancelEdit = useCallback(() => {
    setEditMode(false);
  }, []);

  const duplicateTemplate = useCallback(() => {
    if (!selectedTemplate) return;
    addTemplate({
      name: selectedTemplate.name + ' (copy)',
      subject: selectedTemplate.subject,
      htmlContent: selectedTemplate.htmlContent,
      type: selectedTemplate.type,
    });
  }, [selectedTemplate, addTemplate]);

  const handleDelete = useCallback((id: string) => {
    deleteTemplate(id);
    setDeleteConfirm(null);
    if (selectedId === id) {
      setSelectedId(templates.find(t => t.id !== id)?.id || null);
    }
  }, [deleteTemplate, selectedId, templates]);

  const copyVariable = useCallback((key: string) => {
    navigator.clipboard.writeText(key).catch(() => {});
    setCopiedVar(key);
    setTimeout(() => setCopiedVar(null), 1500);
  }, []);

  const insertVariable = useCallback((key: string) => {
    if (editMode) {
      setEditHtml(prev => prev + key);
    }
  }, [editMode]);

  // Create modal state
  const [newName, setNewName] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [newType, setNewType] = useState<'invitation' | 'reminder'>('invitation');

  const handleCreate = useCallback(() => {
    if (!newName.trim() || !newSubject.trim()) return;
    addTemplate({
      name: newName,
      subject: newSubject,
      type: newType,
      htmlContent: getStarterHtml(newType),
    });
    setShowCreateModal(false);
    setNewName('');
    setNewSubject('');
    setNewType('invitation');
  }, [newName, newSubject, newType, addTemplate]);

  const htmlToShow = editMode ? editHtml : (selectedTemplate?.htmlContent || '');
  const previewHtml = renderPreview(htmlToShow);
  const subjectToShow = editMode ? editSubject : (selectedTemplate?.subject || '');
  const subjectPreview = renderPreview(subjectToShow);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Email Templates</h1>
          <p className="mt-1 text-sm text-slate-500">
            HTML templates with Jinja2 personalization • {templates.length} template(s)
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:shadow-xl"
        >
          <Plus className="h-4 w-4" /> Create Template
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Template List - Left Panel */}
        <div className="xl:col-span-3 space-y-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search templates..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          {/* Template cards */}
          <div className="space-y-2">
            {filteredTemplates.map(template => (
              <div
                key={template.id}
                onClick={() => { setSelectedId(template.id); setEditMode(false); }}
                className={`group relative cursor-pointer rounded-xl border-2 p-4 transition-all ${
                  selectedId === template.id
                    ? 'border-indigo-400 bg-indigo-50 shadow-md'
                    : 'border-slate-100 bg-white hover:border-slate-200 hover:shadow-sm'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                    template.type === 'invitation'
                      ? 'bg-indigo-100 text-indigo-600'
                      : 'bg-amber-100 text-amber-600'
                  }`}>
                    {template.type === 'invitation' ? <Mail className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">{template.name}</p>
                    <p className="mt-1 truncate text-xs text-slate-500">{template.subject}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        template.type === 'invitation'
                          ? 'bg-indigo-100 text-indigo-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}>
                        <Tag className="h-2.5 w-2.5" />
                        {template.type === 'invitation' ? 'Invitation' : 'Reminder'}
                      </span>
                      <span className="text-[10px] text-slate-400">{template.createdAt}</span>
                    </div>
                  </div>
                </div>

                {/* Hover actions */}
                <div className="absolute right-2 top-2 hidden gap-1 group-hover:flex">
                  {deleteConfirm === template.id ? (
                    <div className="flex items-center gap-1 rounded-lg bg-red-50 px-2 py-1">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(template.id); }}
                        className="text-[10px] font-semibold text-red-600 hover:text-red-800"
                      >Yes</button>
                      <span className="text-[10px] text-red-400">|</span>
                      <button
                        onClick={(e) => { e.stopPropagation(); setDeleteConfirm(null); }}
                        className="text-[10px] font-semibold text-slate-500 hover:text-slate-700"
                      >No</button>
                    </div>
                  ) : (
                    <button
                      onClick={(e) => { e.stopPropagation(); setDeleteConfirm(template.id); }}
                      className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}

            {filteredTemplates.length === 0 && (
              <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center">
                <FileText className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-2 text-sm text-slate-400">No templates found</p>
              </div>
            )}
          </div>
        </div>

        {/* Main Content - Right Panel */}
        <div className="xl:col-span-9 space-y-4">
          {selectedTemplate ? (
            <>
              {/* Toolbar */}
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    selectedTemplate.type === 'invitation'
                      ? 'bg-indigo-100 text-indigo-600'
                      : 'bg-amber-100 text-amber-600'
                  }`}>
                    {selectedTemplate.type === 'invitation' ? <Mail className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                  </div>
                  {editMode ? (
                    <input
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      className="min-w-0 flex-1 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-200"
                    />
                  ) : (
                    <h2 className="truncate text-sm font-semibold text-slate-800">{selectedTemplate.name}</h2>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  {/* Device preview toggle */}
                  <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                    <button
                      onClick={() => setPreviewDevice('desktop')}
                      className={`rounded-md p-1.5 transition ${previewDevice === 'desktop' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                      <Monitor className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setPreviewDevice('mobile')}
                      className={`rounded-md p-1.5 transition ${previewDevice === 'mobile' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                      <Smartphone className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="h-6 w-px bg-slate-200" />

                  {editMode ? (
                    <>
                      <button
                        onClick={saveEdit}
                        className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-600"
                      >
                        <Save className="h-3.5 w-3.5" /> Save
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-200"
                      >
                        <X className="h-3.5 w-3.5" /> Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={startEdit}
                        className="flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-100"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        onClick={duplicateTemplate}
                        className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
                      >
                        <Copy className="h-3.5 w-3.5" /> Duplicate
                      </button>
                      <button
                        onClick={() => setShowCode(!showCode)}
                        className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${showCode ? 'bg-slate-800 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}
                      >
                        <Code className="h-3.5 w-3.5" /> Code
                      </button>
                      <button
                        onClick={() => setPreviewFullscreen(!previewFullscreen)}
                        className="rounded-lg bg-slate-50 p-1.5 text-slate-500 transition hover:bg-slate-100"
                      >
                        {previewFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Subject line */}
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <label className="mb-1.5 block text-xs font-medium text-slate-500">Subject Line</label>
                {editMode ? (
                  <input
                    value={editSubject}
                    onChange={e => setEditSubject(e.target.value)}
                    className="w-full rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-indigo-200"
                    placeholder="Subject with {{name}} variables..."
                  />
                ) : (
                  <div
                    className="rounded-lg bg-slate-50 px-4 py-2.5 text-sm text-slate-700"
                    dangerouslySetInnerHTML={{ __html: subjectPreview }}
                  />
                )}
              </div>

              {/* Tabs for bottom panel */}
              <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
                {[
                  { key: 'preview' as const, label: 'Preview', icon: Eye },
                  { key: 'variables' as const, label: 'Variables', icon: Palette },
                  { key: 'info' as const, label: 'Info', icon: FileText },
                ].map(tab => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
                      activeTab === tab.key
                        ? 'bg-white text-indigo-600 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <tab.icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              {activeTab === 'preview' && (
                <div className={`grid gap-4 ${showCode || editMode ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'}`}>
                  {/* Code editor */}
                  {(showCode || editMode) && (
                    <div className="rounded-xl border border-slate-200 bg-slate-900 overflow-hidden">
                      <div className="flex items-center justify-between border-b border-slate-700 px-4 py-2">
                        <span className="text-xs font-medium text-slate-400">HTML Template Code</span>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-slate-500">
                            {htmlToShow.length} characters
                          </span>
                          {!editMode && (
                            <button
                              onClick={() => { navigator.clipboard.writeText(htmlToShow).catch(() => {}); }}
                              className="rounded px-2 py-0.5 text-[10px] text-slate-400 hover:bg-slate-800 hover:text-slate-300"
                            >
                              <Copy className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                      {editMode ? (
                        <textarea
                          value={editHtml}
                          onChange={e => setEditHtml(e.target.value)}
                          className="h-[500px] w-full resize-none bg-transparent p-4 font-mono text-xs leading-relaxed text-emerald-400 outline-none placeholder-slate-600"
                          placeholder="Paste your HTML template code here..."
                          spellCheck={false}
                        />
                      ) : (
                        <pre className="h-[500px] overflow-auto p-4 font-mono text-xs leading-relaxed text-emerald-400">
                          <code>{htmlToShow}</code>
                        </pre>
                      )}
                    </div>
                  )}

                  {/* Preview */}
                  <div className={`rounded-xl border border-slate-200 bg-white overflow-hidden ${previewFullscreen ? 'fixed inset-4 z-50 shadow-2xl' : ''}`}>
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2">
                      <div className="flex items-center gap-2">
                        <Eye className="h-3.5 w-3.5 text-slate-400" />
                        <span className="text-xs font-medium text-slate-500">
                          Preview • {previewDevice === 'desktop' ? 'Desktop' : 'Mobile'}
                        </span>
                      </div>
                      {previewFullscreen && (
                        <button
                          onClick={() => setPreviewFullscreen(false)}
                          className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    <div className={`flex justify-center bg-slate-100 p-4 ${previewFullscreen ? 'h-[calc(100%-40px)]' : 'h-[540px]'}`}>
                      <div className={`h-full overflow-auto rounded-lg bg-white shadow-inner ${
                        previewDevice === 'mobile' ? 'w-[375px] border-4 border-slate-300 rounded-[2rem]' : 'w-full'
                      }`}>
                        {previewDevice === 'mobile' && (
                          <div className="flex items-center justify-center bg-slate-300 py-2">
                            <div className="h-4 w-24 rounded-full bg-slate-400" />
                          </div>
                        )}
                        <iframe
                          srcDoc={previewHtml}
                          title="Email Preview"
                          className="h-full w-full border-0"
                          sandbox="allow-same-origin"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'variables' && (
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <h3 className="mb-4 text-sm font-semibold text-slate-800">Available Personalization Variables</h3>
                  <p className="mb-6 text-xs text-slate-500">
                    Use these variables in your HTML template. When sending, they will be automatically replaced with each recipient's data from Google Sheets.
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {TEMPLATE_VARIABLES.map(v => (
                      <div key={v.key} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-slate-200 hover:shadow-sm">
                        <div className="flex items-center gap-3">
                          <code className={`rounded-lg px-3 py-1.5 text-sm font-bold ${v.color}`}>
                            {v.key}
                          </code>
                          <div>
                            <p className="text-sm font-medium text-slate-700">{v.label}</p>
                            <p className="text-xs text-slate-400">Example: {v.preview}</p>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => copyVariable(v.key)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-indigo-600 hover:shadow-sm"
                            title="Copy"
                          >
                            {copiedVar === v.key ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                          </button>
                          {editMode && (
                            <button
                              onClick={() => insertVariable(v.key)}
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-indigo-600 hover:shadow-sm"
                              title="Insert into template"
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Jinja2 syntax help */}
                  <div className="mt-6 rounded-xl border border-indigo-100 bg-indigo-50 p-5">
                    <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-indigo-800">
                      <Code className="h-4 w-4" /> Jinja2 Syntax Reference
                    </h4>
                    <div className="space-y-3 text-xs text-indigo-700">
                      <div className="rounded-lg bg-white p-3">
                        <code className="font-bold">{'{{ variable }}'}</code>
                        <span className="ml-3 text-indigo-500">— output a variable</span>
                      </div>
                      <div className="rounded-lg bg-white p-3">
                        <code className="font-bold">{'{% if condition %} ... {% endif %}'}</code>
                        <span className="ml-3 text-indigo-500">— conditional block</span>
                      </div>
                      <div className="rounded-lg bg-white p-3">
                        <code className="font-bold">{'{% for item in list %} ... {% endfor %}'}</code>
                        <span className="ml-3 text-indigo-500">— loop</span>
                      </div>
                      <div className="rounded-lg bg-white p-3">
                        <code className="font-bold">{'{{ name|upper }}'}</code>
                        <span className="ml-3 text-indigo-500">— filters (upper, lower, title, default)</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'info' && (
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <h3 className="mb-4 text-sm font-semibold text-slate-800">Template Information</h3>
                      <dl className="space-y-3">
                        <div className="flex justify-between rounded-lg bg-slate-50 px-4 py-2.5">
                          <dt className="text-xs text-slate-500">ID</dt>
                          <dd className="font-mono text-xs text-slate-700">{selectedTemplate.id}</dd>
                        </div>
                        <div className="flex justify-between rounded-lg bg-slate-50 px-4 py-2.5">
                          <dt className="text-xs text-slate-500">Type</dt>
                          <dd className="text-xs font-medium text-slate-700">
                            {selectedTemplate.type === 'invitation' ? 'Invitation' : 'Reminder'}
                          </dd>
                        </div>
                        <div className="flex justify-between rounded-lg bg-slate-50 px-4 py-2.5">
                          <dt className="text-xs text-slate-500">Created</dt>
                          <dd className="text-xs text-slate-700">{selectedTemplate.createdAt}</dd>
                        </div>
                        <div className="flex justify-between rounded-lg bg-slate-50 px-4 py-2.5">
                          <dt className="text-xs text-slate-500">HTML Size</dt>
                          <dd className="text-xs text-slate-700">{(htmlToShow.length / 1024).toFixed(1)} KB</dd>
                        </div>
                        <div className="flex justify-between rounded-lg bg-slate-50 px-4 py-2.5">
                          <dt className="text-xs text-slate-500">Variables used</dt>
                          <dd className="text-xs text-slate-700">
                            {TEMPLATE_VARIABLES.filter(v => htmlToShow.includes(v.key)).length} of {TEMPLATE_VARIABLES.length}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div>
                      <h3 className="mb-4 text-sm font-semibold text-slate-800">Variable Usage</h3>
                      <div className="space-y-2">
                        {TEMPLATE_VARIABLES.map(v => {
                          const used = htmlToShow.includes(v.key);
                          const count = htmlToShow.split(v.key).length - 1;
                          return (
                            <div key={v.key} className={`flex items-center justify-between rounded-lg px-4 py-2.5 ${used ? 'bg-emerald-50' : 'bg-slate-50'}`}>
                              <div className="flex items-center gap-2">
                                {used ? (
                                  <Check className="h-4 w-4 text-emerald-500" />
                                ) : (
                                  <X className="h-4 w-4 text-slate-300" />
                                )}
                                <code className={`text-xs font-bold ${used ? 'text-emerald-700' : 'text-slate-400'}`}>{v.key}</code>
                              </div>
                              <span className="text-xs text-slate-500">
                                {used ? `used ${count}×` : 'not used'}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="mt-6 rounded-xl border border-amber-100 bg-amber-50 p-4">
                        <h4 className="mb-2 flex items-center gap-2 text-xs font-semibold text-amber-800">
                          <AlertCircle className="h-3.5 w-3.5" /> Email HTML Best Practices
                        </h4>
                        <ul className="space-y-1 text-[11px] text-amber-700">
                          <li>• Always use inline CSS (style="...")</li>
                          <li>• Use tables for layout (role="presentation")</li>
                          <li>• Max width 600px for desktop clients</li>
                          <li>• Test in Litmus or Email on Acid</li>
                          <li>• Avoid &lt;div&gt; for structural layout</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="flex items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white py-32">
              <div className="text-center">
                <FileText className="mx-auto h-12 w-12 text-slate-300" />
                <p className="mt-3 text-sm font-medium text-slate-500">Select a template from the list</p>
                <p className="mt-1 text-xs text-slate-400">or create a new one</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Template Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => setShowCreateModal(false)}>
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">Create New Template</h2>
              <button onClick={() => setShowCreateModal(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">Template Name</label>
                <input
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
                  placeholder="e.g. Conference Invitation"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">Subject Line</label>
                <input
                  value={newSubject}
                  onChange={e => setNewSubject(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
                  placeholder="{{name}}, you're invited to..."
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">Template Type</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: 'invitation' as const, label: 'Invitation', icon: Mail, desc: 'Event or conference invite', color: 'indigo' },
                    { value: 'reminder' as const, label: 'Reminder', icon: AlertCircle, desc: 'Webinar or deadline reminder', color: 'amber' },
                  ].map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => setNewType(opt.value)}
                      className={`rounded-xl border-2 p-4 text-left transition ${
                        newType === opt.value
                          ? opt.color === 'indigo' ? 'border-indigo-400 bg-indigo-50' : 'border-amber-400 bg-amber-50'
                          : 'border-slate-100 hover:border-slate-200'
                      }`}
                    >
                      <opt.icon className={`h-5 w-5 ${
                        opt.color === 'indigo' ? 'text-indigo-500' : 'text-amber-500'
                      }`} />
                      <p className="mt-2 text-sm font-semibold text-slate-700">{opt.label}</p>
                      <p className="text-[11px] text-slate-500">{opt.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 rounded-xl bg-slate-100 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                disabled={!newName.trim() || !newSubject.trim()}
                className="flex-1 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 py-2.5 text-sm font-semibold text-white transition hover:shadow-lg disabled:opacity-50"
              >
                Create Template
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function getStarterHtml(type: 'invitation' | 'reminder'): string {
  const gradient = type === 'invitation'
    ? 'linear-gradient(135deg,#4f46e5 0%,#7c3aed 100%)'
    : 'linear-gradient(135deg,#ea580c 0%,#f59e0b 100%)';
  const emoji = type === 'invitation' ? '🎉' : '⏰';
  const title = type === 'invitation' ? 'You\'re Invited!' : 'Reminder';
  const accentColor = type === 'invitation' ? '#4f46e5' : '#ea580c';

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#f0f4f8;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f0f4f8;padding:40px 0;">
<tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
<tr><td style="background:${gradient};padding:48px 40px;text-align:center;">
<h1 style="color:#ffffff;font-size:28px;margin:0 0 8px;">${emoji} ${title}</h1>
<p style="color:rgba(255,255,255,0.7);font-size:16px;margin:0;">Subtitle goes here</p>
</td></tr>
<tr><td style="padding:40px;">
<p style="color:#334155;font-size:18px;margin:0 0 20px;">Hello, <strong style="color:${accentColor};">{{name}}</strong>!</p>
<p style="color:#475569;font-size:15px;line-height:1.7;margin:0 0 20px;">Email body text for <strong>{{company}}</strong>.</p>
<p style="color:#475569;font-size:15px;line-height:1.7;margin:0 0 24px;">Your role: {{custom_field}}</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto;">
<tr><td style="background:${gradient};border-radius:12px;padding:16px 40px;text-align:center;">
<a href="#" style="color:#ffffff;text-decoration:none;font-size:16px;font-weight:600;">Take Action →</a>
</td></tr></table>
</td></tr>
<tr><td style="background-color:#f8fafc;padding:24px 40px;text-align:center;border-top:1px solid #e2e8f0;">
<p style="color:#94a3b8;font-size:12px;margin:0;">© 2025 Your Company. All rights reserved.</p>
</td></tr>
</table>
</td></tr></table>
</body></html>`;
}
