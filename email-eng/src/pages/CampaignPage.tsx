import { useState, useRef, useCallback, useEffect } from 'react';
import {
  Send, Play, Pause, Square, Settings, Users, FileText, Clock,
  AlertTriangle, CheckCircle, XCircle, Shield, Zap, Mail,
  ChevronDown, ChevronUp, Eye, SkipForward, Info, Loader2,
  RefreshCw, ArrowRight, Timer, Hash, AtSign, Building2
} from 'lucide-react';
import { Contact, EmailTemplate, SendLog, CampaignSummary } from '../types';

interface CampaignPageProps {
  contacts: Contact[];
  templates: EmailTemplate[];
  addLog: (log: SendLog) => void;
  addCampaign: (campaign: CampaignSummary) => void;
  updateContactStatus: (id: string, status: Contact['status']) => void;
}

interface SendingState {
  isRunning: boolean;
  isPaused: boolean;
  current: number;
  total: number;
  sent: number;
  errors: number;
  skipped: number;
  currentEmail: string;
  currentName: string;
  startTime: number | null;
  logs: SendLog[];
  phase: 'idle' | 'preparing' | 'sending' | 'paused' | 'completed' | 'stopped';
}

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CampaignPage({ contacts, templates, addLog, addCampaign, updateContactStatus }: CampaignPageProps) {
  // Config
  const [templateId, setTemplateId] = useState(templates[0]?.id || '');
  const [filterStatus, setFilterStatus] = useState('Active');
  const [delayMin, setDelayMin] = useState(5);
  const [delayMax, setDelayMax] = useState(10);
  const [maxEmails, setMaxEmails] = useState(50);
  const [senderName, setSenderName] = useState('Email Automation System');
  const [testEmail, setTestEmail] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewContact, setPreviewContact] = useState<Contact | null>(null);
  const [confirmStart, setConfirmStart] = useState(false);
  const [showTestSent, setShowTestSent] = useState(false);

  // Sending state
  const [sending, setSending] = useState<SendingState>({
    isRunning: false,
    isPaused: false,
    current: 0,
    total: 0,
    sent: 0,
    errors: 0,
    skipped: 0,
    currentEmail: '',
    currentName: '',
    startTime: null,
    logs: [],
    phase: 'idle',
  });

  const pauseRef = useRef(false);
  const stopRef = useRef(false);
  const sendingRef = useRef(false);

  // Derived
  const selectedTemplate = templates.find(t => t.id === templateId);
  const filteredContacts = contacts.filter(c => c.status === filterStatus);
  const recipientCount = Math.min(filteredContacts.length, maxEmails);

  // Personalize template
  const personalizeHtml = useCallback((html: string, contact: Contact) => {
    return html
      .replace(/\{\{name\}\}/g, contact.name)
      .replace(/\{\{company\}\}/g, contact.company)
      .replace(/\{\{custom_field\}\}/g, contact.customField || '')
      .replace(/\{\{email\}\}/g, contact.email);
  }, []);

  const personalizeSubject = useCallback((subject: string, contact: Contact) => {
    return subject
      .replace(/\{\{name\}\}/g, contact.name)
      .replace(/\{\{company\}\}/g, contact.company)
      .replace(/\{\{custom_field\}\}/g, contact.customField || '')
      .replace(/\{\{email\}\}/g, contact.email);
  }, []);

  // Preview
  useEffect(() => {
    if (filteredContacts.length > 0 && !previewContact) {
      setPreviewContact(filteredContacts[0]);
    }
  }, [filteredContacts, previewContact]);

  // Random delay
  const getDelay = useCallback(() => {
    return (Math.random() * (delayMax - delayMin) + delayMin) * 1000;
  }, [delayMin, delayMax]);

  // Sleep helper
  const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  // Simulate sending
  const startSending = useCallback(async () => {
    if (sendingRef.current) return;
    sendingRef.current = true;
    stopRef.current = false;
    pauseRef.current = false;

    const recipients = filteredContacts.slice(0, maxEmails);
    const campaignLogs: SendLog[] = [];

    setSending({
      isRunning: true,
      isPaused: false,
      current: 0,
      total: recipients.length,
      sent: 0,
      errors: 0,
      skipped: 0,
      currentEmail: '',
      currentName: '',
      startTime: Date.now(),
      logs: [],
      phase: 'preparing',
    });

    // Preparation phase
    await sleep(1500);

    if (stopRef.current) {
      setSending(prev => ({ ...prev, isRunning: false, phase: 'stopped' }));
      sendingRef.current = false;
      return;
    }

    setSending(prev => ({ ...prev, phase: 'sending' }));

    for (let i = 0; i < recipients.length; i++) {
      // Check stop
      if (stopRef.current) {
        setSending(prev => ({ ...prev, isRunning: false, phase: 'stopped' }));
        break;
      }

      // Check pause
      while (pauseRef.current && !stopRef.current) {
        await sleep(200);
      }
      if (stopRef.current) {
        setSending(prev => ({ ...prev, isRunning: false, phase: 'stopped' }));
        break;
      }

      const contact = recipients[i];
      const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

      setSending(prev => ({
        ...prev,
        current: i + 1,
        currentEmail: contact.email,
        currentName: contact.name,
      }));

      // Validate email
      if (!emailRegex.test(contact.email)) {
        const log: SendLog = {
          id: `log_${Date.now()}_${i}`,
          email: contact.email,
          name: contact.name,
          company: contact.company,
          template: selectedTemplate?.name || '',
          status: 'error',
          errorMessage: 'Invalid email address',
          sentAt: now,
        };
        campaignLogs.push(log);
        addLog(log);
        updateContactStatus(contact.id, 'Error');
        setSending(prev => ({
          ...prev,
          errors: prev.errors + 1,
          logs: [...prev.logs, log],
        }));
        await sleep(500);
        continue;
      }

      // Simulate sending (random success/failure)
      const simulateDelay = Math.random() * 1000 + 500;
      await sleep(simulateDelay);

      // 90% success rate simulation
      const isSuccess = Math.random() > 0.1;

      if (isSuccess) {
        const log: SendLog = {
          id: `log_${Date.now()}_${i}`,
          email: contact.email,
          name: contact.name,
          company: contact.company,
          template: selectedTemplate?.name || '',
          status: 'sent',
          sentAt: now,
        };
        campaignLogs.push(log);
        addLog(log);
        updateContactStatus(contact.id, 'Sent');
        setSending(prev => ({
          ...prev,
          sent: prev.sent + 1,
          logs: [...prev.logs, log],
        }));
      } else {
        const errors = ['Mailbox full', 'Temporary server error', 'Rate limit exceeded', 'Connection timeout'];
        const log: SendLog = {
          id: `log_${Date.now()}_${i}`,
          email: contact.email,
          name: contact.name,
          company: contact.company,
          template: selectedTemplate?.name || '',
          status: 'error',
          errorMessage: errors[Math.floor(Math.random() * errors.length)],
          sentAt: now,
        };
        campaignLogs.push(log);
        addLog(log);
        updateContactStatus(contact.id, 'Error');
        setSending(prev => ({
          ...prev,
          errors: prev.errors + 1,
          logs: [...prev.logs, log],
        }));
      }

      // Delay between emails (except last)
      if (i < recipients.length - 1 && !stopRef.current) {
        const delay = getDelay();
        const steps = Math.ceil(delay / 100);
        for (let s = 0; s < steps; s++) {
          if (stopRef.current) break;
          while (pauseRef.current && !stopRef.current) {
            await sleep(200);
          }
          await sleep(100);
        }
      }
    }

    // Finalize
    if (!stopRef.current) {
      setSending(prev => ({ ...prev, isRunning: false, phase: 'completed' }));
    }

    // Add campaign summary
    const sentCount = campaignLogs.filter(l => l.status === 'sent').length;
    const errCount = campaignLogs.filter(l => l.status === 'error').length;
    addCampaign({
      id: `camp_${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      template: selectedTemplate?.name || '',
      sent: sentCount,
      errors: errCount,
      total: campaignLogs.length,
    });

    sendingRef.current = false;
    setConfirmStart(false);
  }, [filteredContacts, maxEmails, selectedTemplate, addLog, addCampaign, updateContactStatus, getDelay]);

  const handlePause = () => {
    pauseRef.current = !pauseRef.current;
    setSending(prev => ({
      ...prev,
      isPaused: pauseRef.current,
      phase: pauseRef.current ? 'paused' : 'sending',
    }));
  };

  const handleStop = () => {
    stopRef.current = true;
    pauseRef.current = false;
  };

  const handleReset = () => {
    setSending({
      isRunning: false,
      isPaused: false,
      current: 0,
      total: 0,
      sent: 0,
      errors: 0,
      skipped: 0,
      currentEmail: '',
      currentName: '',
      startTime: null,
      logs: [],
      phase: 'idle',
    });
    setConfirmStart(false);
  };

  const handleTestSend = () => {
    setShowTestSent(true);
    setTimeout(() => setShowTestSent(false), 3000);
  };

  // Elapsed time
  const elapsed = sending.startTime ? Math.floor((Date.now() - sending.startTime) / 1000) : 0;
  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  // Auto-update elapsed
  const [, setTick] = useState(0);
  useEffect(() => {
    if (sending.isRunning) {
      const interval = setInterval(() => setTick(t => t + 1), 1000);
      return () => clearInterval(interval);
    }
  }, [sending.isRunning]);

  const progress = sending.total > 0 ? (sending.current / sending.total) * 100 : 0;
  const isActive = sending.phase !== 'idle' && sending.phase !== 'completed' && sending.phase !== 'stopped';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
              <Send className="w-5 h-5 text-white" />
            </div>
            Launch Campaign
          </h1>
          <p className="text-slate-500 mt-1">Configure parameters and start your email campaign</p>
        </div>
        {sending.phase === 'idle' && (
          <div className="flex items-center gap-2 text-sm bg-amber-50 text-amber-700 px-4 py-2 rounded-xl border border-amber-200">
            <Shield className="w-4 h-4" />
            Limit: {maxEmails} emails per run
          </div>
        )}
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left: Config */}
        <div className="xl:col-span-2 space-y-6">

          {/* Step 1: Template */}
          <div className={`bg-white rounded-2xl border shadow-sm overflow-hidden ${isActive ? 'opacity-60 pointer-events-none' : ''}`}>
            <div className="px-6 py-4 border-b bg-slate-50 flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-bold text-sm">1</div>
              <div>
                <h3 className="font-semibold text-slate-900">Select Template</h3>
                <p className="text-xs text-slate-500">Choose an email template for your campaign</p>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {templates.map(t => (
                  <button
                    key={t.id}
                    onClick={() => setTemplateId(t.id)}
                    className={`text-left p-4 rounded-xl border-2 transition-all ${
                      templateId === t.id
                        ? 'border-indigo-500 bg-indigo-50 shadow-md'
                        : 'border-slate-200 hover:border-slate-300 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        t.type === 'invitation' ? 'bg-indigo-100 text-indigo-600' : 'bg-orange-100 text-orange-600'
                      }`}>
                        {t.type === 'invitation' ? <Mail className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-900 truncate">{t.name}</p>
                        <p className="text-sm text-slate-500 mt-1 truncate">{t.subject}</p>
                        <p className="text-xs text-slate-400 mt-2">Created: {t.createdAt}</p>
                      </div>
                      {templateId === t.id && (
                        <CheckCircle className="w-5 h-5 text-indigo-500 flex-shrink-0" />
                      )}
                    </div>
                  </button>
                ))}
              </div>

              {selectedTemplate && (
                <button
                  onClick={() => setShowPreview(!showPreview)}
                  className="mt-4 flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700"
                >
                  <Eye className="w-4 h-4" />
                  {showPreview ? 'Hide preview' : 'Preview template'}
                </button>
              )}

              {showPreview && selectedTemplate && previewContact && (
                <div className="mt-4 border rounded-xl overflow-hidden">
                  <div className="bg-slate-50 px-4 py-2 flex items-center gap-2 text-sm text-slate-600 border-b">
                    <Eye className="w-4 h-4" />
                    Preview for: {previewContact.name} ({previewContact.email})
                  </div>
                  <div className="bg-white">
                    <iframe
                      srcDoc={personalizeHtml(selectedTemplate.htmlContent, previewContact)}
                      className="w-full h-[400px] border-0"
                      title="Preview"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Step 2: Recipients */}
          <div className={`bg-white rounded-2xl border shadow-sm overflow-hidden ${isActive ? 'opacity-60 pointer-events-none' : ''}`}>
            <div className="px-6 py-4 border-b bg-slate-50 flex items-center gap-3">
              <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600 font-bold text-sm">2</div>
              <div>
                <h3 className="font-semibold text-slate-900">Recipients</h3>
                <p className="text-xs text-slate-500">Filter contacts by status</p>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex flex-wrap gap-3">
                {['Active', 'Inactive', 'Sent', 'Error', 'Bounced'].map(status => {
                  const count = contacts.filter(c => c.status === status).length;
                  const colors: Record<string, string> = {
                    Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                    Inactive: 'bg-slate-50 text-slate-700 border-slate-200',
                    Sent: 'bg-blue-50 text-blue-700 border-blue-200',
                    Error: 'bg-red-50 text-red-700 border-red-200',
                    Bounced: 'bg-orange-50 text-orange-700 border-orange-200',
                  };
                  return (
                    <button
                      key={status}
                      onClick={() => setFilterStatus(status)}
                      className={`px-4 py-2 rounded-xl border-2 font-medium text-sm transition-all ${
                        filterStatus === status
                          ? colors[status] + ' shadow-md ring-2 ring-offset-1 ring-current/20'
                          : 'border-slate-200 text-slate-500 hover:border-slate-300'
                      }`}
                    >
                      {status} ({count})
                    </button>
                  );
                })}
              </div>

              {/* Recipients table */}
              <div className="border rounded-xl overflow-hidden">
                <div className="max-h-64 overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 sticky top-0">
                      <tr>
                        <th className="text-left px-4 py-2 text-slate-500 font-medium"><Hash className="w-3 h-3 inline" /></th>
                        <th className="text-left px-4 py-2 text-slate-500 font-medium">Name</th>
                        <th className="text-left px-4 py-2 text-slate-500 font-medium">Email</th>
                        <th className="text-left px-4 py-2 text-slate-500 font-medium">Company</th>
                        <th className="text-left px-4 py-2 text-slate-500 font-medium">Role</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredContacts.slice(0, maxEmails).map((c, i) => {
                        const validEmail = emailRegex.test(c.email);
                        return (
                          <tr key={c.id} className={`border-t ${!validEmail ? 'bg-red-50' : 'hover:bg-slate-50'}`}>
                            <td className="px-4 py-2 text-slate-400">{i + 1}</td>
                            <td className="px-4 py-2 text-slate-900 font-medium">{c.name}</td>
                            <td className="px-4 py-2">
                              <div className="flex items-center gap-2">
                                <AtSign className={`w-3 h-3 ${validEmail ? 'text-slate-400' : 'text-red-500'}`} />
                                <span className={validEmail ? 'text-slate-600' : 'text-red-600'}>{c.email}</span>
                                {!validEmail && (
                                  <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">invalid</span>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-2 text-slate-600">
                              <div className="flex items-center gap-1">
                                <Building2 className="w-3 h-3 text-slate-400" />
                                {c.company}
                              </div>
                            </td>
                            <td className="px-4 py-2 text-slate-500">{c.customField}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-slate-600">
                  <Users className="w-4 h-4" />
                  Will be sent to: <strong className="text-indigo-600">{recipientCount}</strong> of {filteredContacts.length} contacts
                </div>
                {filteredContacts.some(c => !emailRegex.test(c.email)) && (
                  <div className="flex items-center gap-1 text-amber-600">
                    <AlertTriangle className="w-4 h-4" />
                    Invalid emails detected (will be skipped with error)
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Step 3: Settings */}
          <div className={`bg-white rounded-2xl border shadow-sm overflow-hidden ${isActive ? 'opacity-60 pointer-events-none' : ''}`}>
            <div className="px-6 py-4 border-b bg-slate-50 flex items-center gap-3">
              <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600 font-bold text-sm">3</div>
              <div className="flex-1">
                <h3 className="font-semibold text-slate-900">Send Settings</h3>
                <p className="text-xs text-slate-500">Delay, limit, sender name</p>
              </div>
              <button
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700"
              >
                <Settings className="w-4 h-4" />
                {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    <Timer className="w-4 h-4 inline mr-1" />
                    Min Delay (sec)
                  </label>
                  <input
                    type="number"
                    value={delayMin}
                    onChange={e => setDelayMin(Number(e.target.value))}
                    min={1}
                    max={60}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    <Timer className="w-4 h-4 inline mr-1" />
                    Max Delay (sec)
                  </label>
                  <input
                    type="number"
                    value={delayMax}
                    onChange={e => setDelayMax(Number(e.target.value))}
                    min={1}
                    max={120}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    <Shield className="w-4 h-4 inline mr-1" />
                    Email Limit
                  </label>
                  <input
                    type="number"
                    value={maxEmails}
                    onChange={e => setMaxEmails(Math.min(50, Number(e.target.value)))}
                    min={1}
                    max={50}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                  <p className="text-xs text-slate-400 mt-1">Maximum 50 (Gmail protection)</p>
                </div>
              </div>

              {showAdvanced && (
                <div className="border-t pt-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Sender Name</label>
                      <input
                        type="text"
                        value={senderName}
                        onChange={e => setSenderName(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Test Email</label>
                      <div className="flex gap-2">
                        <input
                          type="email"
                          value={testEmail}
                          onChange={e => setTestEmail(e.target.value)}
                          placeholder="test@example.com"
                          className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        />
                        <button
                          onClick={handleTestSend}
                          disabled={!testEmail || !emailRegex.test(testEmail)}
                          className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-sm hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                        >
                          Test
                        </button>
                      </div>
                      {showTestSent && (
                        <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          Test email sent (simulation)
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-4 text-sm text-slate-600 space-y-2">
                    <p className="font-medium text-slate-700 flex items-center gap-2"><Info className="w-4 h-4" /> Gmail API Configuration:</p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-white p-2 rounded-lg"><code>GMAIL_CREDENTIALS_FILE</code>: credentials.json</div>
                      <div className="bg-white p-2 rounded-lg"><code>GMAIL_TOKEN_FILE</code>: token.json</div>
                      <div className="bg-white p-2 rounded-lg"><code>SENDER_EMAIL</code>: from env</div>
                      <div className="bg-white p-2 rounded-lg"><code>SCOPES</code>: gmail.send</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Estimated time */}
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-indigo-500" />
                  <div>
                    <p className="text-sm font-medium text-slate-700">Estimated sending time</p>
                    <p className="text-xs text-slate-500">
                      {recipientCount} emails × {delayMin}–{delayMax} sec delay
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-indigo-600">
                    ~{Math.ceil(recipientCount * ((delayMin + delayMax) / 2) / 60)} min
                  </p>
                  <p className="text-xs text-slate-500">
                    {Math.ceil(recipientCount * delayMin / 60)} — {Math.ceil(recipientCount * delayMax / 60)} min range
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Actions & Progress */}
        <div className="space-y-6">
          {/* Summary card */}
          <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b bg-gradient-to-r from-indigo-500 to-purple-600">
              <h3 className="font-semibold text-white flex items-center gap-2">
                <Zap className="w-5 h-5" />
                Campaign Summary
              </h3>
            </div>
            <div className="p-6 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-2"><FileText className="w-4 h-4" /> Template</span>
                <span className="font-medium text-slate-900 truncate ml-2 max-w-[160px]">{selectedTemplate?.name || '—'}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-2"><Users className="w-4 h-4" /> Recipients</span>
                <span className="font-medium text-slate-900">{recipientCount}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-2"><Clock className="w-4 h-4" /> Delay</span>
                <span className="font-medium text-slate-900">{delayMin}–{delayMax} sec</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-2"><Shield className="w-4 h-4" /> Limit</span>
                <span className="font-medium text-slate-900">{maxEmails} emails</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-2"><Mail className="w-4 h-4" /> Sender</span>
                <span className="font-medium text-slate-900 truncate ml-2 max-w-[140px]">{senderName}</span>
              </div>

              {selectedTemplate && (
                <>
                  <div className="border-t pt-3">
                    <p className="text-xs text-slate-500 mb-1">Email subject:</p>
                    <p className="text-sm text-slate-900 bg-slate-50 px-3 py-2 rounded-lg">
                      {previewContact ? personalizeSubject(selectedTemplate.subject, previewContact) : selectedTemplate.subject}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Action buttons */}
          {sending.phase === 'idle' && (
            <div className="space-y-3">
              {!confirmStart ? (
                <button
                  onClick={() => setConfirmStart(true)}
                  disabled={recipientCount === 0 || !selectedTemplate}
                  className="w-full py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl font-semibold flex items-center justify-center gap-3 hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed text-lg"
                >
                  <Play className="w-6 h-6" />
                  Launch Campaign
                </button>
              ) : (
                <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center gap-2 text-amber-700 font-semibold">
                    <AlertTriangle className="w-5 h-5" />
                    Confirm Launch
                  </div>
                  <p className="text-sm text-amber-600">
                    Will send <strong>{recipientCount}</strong> emails
                    using template «{selectedTemplate?.name}».
                    Delay: {delayMin}–{delayMax} sec.
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={startSending}
                      className="flex-1 py-3 bg-green-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-green-600"
                    >
                      <CheckCircle className="w-5 h-5" />
                      Yes, Send
                    </button>
                    <button
                      onClick={() => setConfirmStart(false)}
                      className="flex-1 py-3 bg-slate-200 text-slate-700 rounded-xl font-semibold hover:bg-slate-300"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Sending Progress */}
          {sending.phase !== 'idle' && (
            <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
              <div className={`px-6 py-4 border-b ${
                sending.phase === 'completed' ? 'bg-green-50' :
                sending.phase === 'stopped' ? 'bg-red-50' :
                sending.phase === 'paused' ? 'bg-amber-50' :
                'bg-blue-50'
              }`}>
                <div className="flex items-center justify-between">
                  <h3 className={`font-semibold flex items-center gap-2 ${
                    sending.phase === 'completed' ? 'text-green-700' :
                    sending.phase === 'stopped' ? 'text-red-700' :
                    sending.phase === 'paused' ? 'text-amber-700' :
                    'text-blue-700'
                  }`}>
                    {sending.phase === 'preparing' && <><Loader2 className="w-5 h-5 animate-spin" /> Preparing...</>}
                    {sending.phase === 'sending' && <><Loader2 className="w-5 h-5 animate-spin" /> Sending...</>}
                    {sending.phase === 'paused' && <><Pause className="w-5 h-5" /> Paused</>}
                    {sending.phase === 'completed' && <><CheckCircle className="w-5 h-5" /> Completed!</>}
                    {sending.phase === 'stopped' && <><Square className="w-5 h-5" /> Stopped</>}
                  </h3>
                  <span className="text-sm text-slate-500 flex items-center gap-1">
                    <Timer className="w-4 h-4" />
                    {formatTime(elapsed)}
                  </span>
                </div>
              </div>

              <div className="p-6 space-y-4">
                {/* Progress bar */}
                <div>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-slate-600">{sending.current} / {sending.total}</span>
                    <span className="font-semibold text-indigo-600">{Math.round(progress)}%</span>
                  </div>
                  <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        sending.phase === 'completed' ? 'bg-gradient-to-r from-green-400 to-emerald-500' :
                        sending.phase === 'stopped' ? 'bg-gradient-to-r from-red-400 to-red-500' :
                        'bg-gradient-to-r from-indigo-400 to-purple-500'
                      }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                {/* Current email */}
                {sending.isRunning && sending.currentEmail && (
                  <div className="bg-slate-50 rounded-xl p-3 flex items-center gap-3">
                    <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                      <Send className="w-4 h-4 text-indigo-600 animate-pulse" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-900 truncate">{sending.currentName}</p>
                      <p className="text-xs text-slate-500 truncate">{sending.currentEmail}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 animate-pulse" />
                  </div>
                )}

                {/* Stats */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-green-50 rounded-xl p-3 text-center">
                    <p className="text-2xl font-bold text-green-600">{sending.sent}</p>
                    <p className="text-xs text-green-500">Sent</p>
                  </div>
                  <div className="bg-red-50 rounded-xl p-3 text-center">
                    <p className="text-2xl font-bold text-red-600">{sending.errors}</p>
                    <p className="text-xs text-red-500">Errors</p>
                  </div>
                  <div className="bg-blue-50 rounded-xl p-3 text-center">
                    <p className="text-2xl font-bold text-blue-600">
                      {sending.total > 0 ? Math.round((sending.sent / Math.max(sending.current, 1)) * 100) : 0}%
                    </p>
                    <p className="text-xs text-blue-500">Success</p>
                  </div>
                </div>

                {/* Controls */}
                {sending.isRunning && (
                  <div className="flex gap-2">
                    <button
                      onClick={handlePause}
                      className={`flex-1 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
                        sending.isPaused
                          ? 'bg-green-100 text-green-700 hover:bg-green-200'
                          : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                      }`}
                    >
                      {sending.isPaused ? <><Play className="w-5 h-5" /> Resume</> : <><Pause className="w-5 h-5" /> Pause</>}
                    </button>
                    <button
                      onClick={handleStop}
                      className="flex-1 py-3 bg-red-100 text-red-700 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-red-200"
                    >
                      <Square className="w-5 h-5" />
                      Stop
                    </button>
                  </div>
                )}

                {(sending.phase === 'completed' || sending.phase === 'stopped') && (
                  <button
                    onClick={handleReset}
                    className="w-full py-3 bg-slate-100 text-slate-700 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-slate-200"
                  >
                    <RefreshCw className="w-5 h-5" />
                    New Campaign
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Safety info */}
          <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl p-5 border">
            <h4 className="font-semibold text-slate-700 flex items-center gap-2 mb-3">
              <Shield className="w-5 h-5 text-green-500" />
              Account Protection
            </h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-3 h-3 text-green-500 mt-0.5 flex-shrink-0" />
                Gmail API (OAuth 2.0), not SMTP
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-3 h-3 text-green-500 mt-0.5 flex-shrink-0" />
                Limit of 50 emails per run
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-3 h-3 text-green-500 mt-0.5 flex-shrink-0" />
                5–10 sec delay between sends
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-3 h-3 text-green-500 mt-0.5 flex-shrink-0" />
                Email validation before sending
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-3 h-3 text-green-500 mt-0.5 flex-shrink-0" />
                Credentials via environment variables
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-3 h-3 text-green-500 mt-0.5 flex-shrink-0" />
                Pause and stop at any moment
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Sending logs */}
      {sending.logs.length > 0 && (
        <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b bg-slate-50 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-slate-400" />
              Current Campaign Log
            </h3>
            <span className="text-sm text-slate-500">{sending.logs.length} records</span>
          </div>
          <div className="max-h-80 overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 sticky top-0">
                <tr>
                  <th className="text-left px-4 py-2 text-slate-500 font-medium">#</th>
                  <th className="text-left px-4 py-2 text-slate-500 font-medium">Status</th>
                  <th className="text-left px-4 py-2 text-slate-500 font-medium">Recipient</th>
                  <th className="text-left px-4 py-2 text-slate-500 font-medium">Email</th>
                  <th className="text-left px-4 py-2 text-slate-500 font-medium">Company</th>
                  <th className="text-left px-4 py-2 text-slate-500 font-medium">Time</th>
                  <th className="text-left px-4 py-2 text-slate-500 font-medium">Error</th>
                </tr>
              </thead>
              <tbody>
                {sending.logs.map((log, i) => (
                  <tr key={log.id} className={`border-t ${log.status === 'error' ? 'bg-red-50' : ''}`}>
                    <td className="px-4 py-2 text-slate-400">{i + 1}</td>
                    <td className="px-4 py-2">
                      {log.status === 'sent' ? (
                        <span className="inline-flex items-center gap-1 text-green-600 bg-green-100 px-2 py-0.5 rounded-full text-xs font-medium">
                          <CheckCircle className="w-3 h-3" /> Sent
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-red-600 bg-red-100 px-2 py-0.5 rounded-full text-xs font-medium">
                          <XCircle className="w-3 h-3" /> Error
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2 font-medium text-slate-900">{log.name}</td>
                    <td className="px-4 py-2 text-slate-600">{log.email}</td>
                    <td className="px-4 py-2 text-slate-600">{log.company}</td>
                    <td className="px-4 py-2 text-slate-500 text-xs">{log.sentAt}</td>
                    <td className="px-4 py-2 text-red-500 text-xs">{log.errorMessage || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Completion summary */}
      {(sending.phase === 'completed' || sending.phase === 'stopped') && (
        <div className={`rounded-2xl border-2 p-6 ${
          sending.phase === 'completed' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
        }`}>
          <div className="flex items-start gap-4">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
              sending.phase === 'completed' ? 'bg-green-100' : 'bg-red-100'
            }`}>
              {sending.phase === 'completed' ? (
                <CheckCircle className="w-8 h-8 text-green-500" />
              ) : (
                <Square className="w-8 h-8 text-red-500" />
              )}
            </div>
            <div className="flex-1">
              <h3 className={`text-xl font-bold ${sending.phase === 'completed' ? 'text-green-800' : 'text-red-800'}`}>
                {sending.phase === 'completed' ? 'Campaign Completed!' : 'Campaign Stopped'}
              </h3>
              <p className={`text-sm mt-1 ${sending.phase === 'completed' ? 'text-green-600' : 'text-red-600'}`}>
                Processed {sending.current} of {sending.total} contacts in {formatTime(elapsed)}
              </p>
              <div className="flex flex-wrap gap-4 mt-4">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span className="text-sm font-medium text-slate-700">Sent: {sending.sent}</span>
                </div>
                <div className="flex items-center gap-2">
                  <XCircle className="w-5 h-5 text-red-500" />
                  <span className="text-sm font-medium text-slate-700">Errors: {sending.errors}</span>
                </div>
                <div className="flex items-center gap-2">
                  <SkipForward className="w-5 h-5 text-blue-500" />
                  <span className="text-sm font-medium text-slate-700">
                    Success rate: {sending.current > 0 ? Math.round((sending.sent / sending.current) * 100) : 0}%
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-3 flex items-center gap-1">
                <Info className="w-3 h-3" />
                Log saved • Contact statuses updated • Campaign recorded in history
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
