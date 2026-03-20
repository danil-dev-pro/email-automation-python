import { useState } from 'react';
import {
  Settings, Shield, Mail, Database, Bell, Eye, EyeOff,
  CheckCircle, Copy, AlertTriangle, Info,
  ExternalLink, Save, ChevronRight, Key, Globe, Clock,
  FileCode, Terminal, Download, Zap
} from 'lucide-react';

type TabKey = 'gmail' | 'sheets' | 'sending' | 'notifications' | 'python';

interface SettingField {
  label: string;
  key: string;
  type: 'text' | 'password' | 'number' | 'select' | 'toggle';
  placeholder?: string;
  hint?: string;
  options?: string[];
  env?: string;
}

const GMAIL_FIELDS: SettingField[] = [
  { label: 'Sender Name', key: 'senderName', type: 'text', placeholder: 'Your Name', env: 'SENDER_NAME' },
  { label: 'Sender Email', key: 'senderEmail', type: 'text', placeholder: 'you@gmail.com', env: 'SENDER_EMAIL' },
  { label: 'Credentials JSON Path', key: 'credentialsPath', type: 'text', placeholder: 'credentials.json', hint: 'Path to the file from Google Cloud Console', env: 'CREDENTIALS_PATH' },
  { label: 'Token JSON Path', key: 'tokenPath', type: 'text', placeholder: 'token.json', hint: 'Automatically created on first run', env: 'TOKEN_PATH' },
  { label: 'Admin Email (reports)', key: 'adminEmail', type: 'text', placeholder: 'admin@example.com', hint: 'Recipient of the final report', env: 'ADMIN_EMAIL' },
];

const SHEETS_FIELDS: SettingField[] = [
  { label: 'Spreadsheet ID', key: 'spreadsheetId', type: 'password', placeholder: '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms', hint: 'From URL: /spreadsheets/d/{ID}/edit', env: 'SPREADSHEET_ID' },
  { label: 'Sheet Name', key: 'sheetName', type: 'text', placeholder: 'Sheet1', env: 'SHEET_NAME' },
  { label: 'Service Account JSON', key: 'serviceAccountPath', type: 'text', placeholder: 'service_account.json', hint: 'For accessing the sheet without OAuth', env: 'GOOGLE_SA_JSON' },
  { label: 'Status Column', key: 'statusCol', type: 'text', placeholder: 'Status', hint: 'Name of the status column', env: 'STATUS_COLUMN' },
  { label: 'Filter Status', key: 'filterStatus', type: 'select', options: ['Active', 'Pending', 'All'], env: 'FILTER_STATUS' },
];

const SENDING_FIELDS: SettingField[] = [
  { label: 'Min Delay (sec)', key: 'delayMin', type: 'number', placeholder: '5', hint: 'Minimum pause between emails', env: 'DELAY_MIN' },
  { label: 'Max Delay (sec)', key: 'delayMax', type: 'number', placeholder: '10', hint: 'Maximum pause between emails', env: 'DELAY_MAX' },
  { label: 'Send Limit per Run', key: 'sendLimit', type: 'number', placeholder: '50', hint: 'Max. 500/day on Gmail free plan', env: 'SEND_LIMIT' },
  { label: 'Log File', key: 'logFile', type: 'text', placeholder: 'email_log.csv', env: 'LOG_FILE' },
  { label: 'Retry on Error', key: 'retryOnError', type: 'toggle', env: 'RETRY_ON_ERROR' },
];

const PYTHON_FILES = [
  {
    name: 'config.py',
    description: 'All settings via environment variables',
    icon: <Settings size={14} />,
    color: 'blue',
    content: `import os
from dotenv import load_dotenv

load_dotenv()

# Gmail API
SENDER_NAME = os.environ.get("SENDER_NAME", "Your Name")
SENDER_EMAIL = os.environ.get("SENDER_EMAIL", "")
CREDENTIALS_PATH = os.environ.get("CREDENTIALS_PATH", "credentials.json")
TOKEN_PATH = os.environ.get("TOKEN_PATH", "token.json")
ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "")

# Google Sheets
SPREADSHEET_ID = os.environ.get("SPREADSHEET_ID", "")
SHEET_NAME = os.environ.get("SHEET_NAME", "Sheet1")
GOOGLE_SA_JSON = os.environ.get("GOOGLE_SA_JSON", "service_account.json")
STATUS_COLUMN = os.environ.get("STATUS_COLUMN", "Status")
FILTER_STATUS = os.environ.get("FILTER_STATUS", "Active")

# Sending
DELAY_MIN = int(os.environ.get("DELAY_MIN", 5))
DELAY_MAX = int(os.environ.get("DELAY_MAX", 10))
SEND_LIMIT = int(os.environ.get("SEND_LIMIT", 50))
LOG_FILE = os.environ.get("LOG_FILE", "email_log.csv")
RETRY_ON_ERROR = os.environ.get("RETRY_ON_ERROR", "false").lower() == "true"

# Gmail API Scopes
GMAIL_SCOPES = ["https://www.googleapis.com/auth/gmail.send"]`,
  },
  {
    name: 'email_sender.py',
    description: 'Core sending logic via Gmail API',
    icon: <Mail size={14} />,
    color: 'indigo',
    content: `import base64, csv, os, re, time, random
from datetime import datetime
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.base import MIMEBase
from email import encoders

import gspread
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from jinja2 import Environment, FileSystemLoader

import config

def get_gmail_service():
    """Authenticate via OAuth 2.0 and create Gmail API service."""
    creds = None
    if os.path.exists(config.TOKEN_PATH):
        creds = Credentials.from_authorized_user_file(
            config.TOKEN_PATH, config.GMAIL_SCOPES
        )
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            flow = InstalledAppFlow.from_client_secrets_file(
                config.CREDENTIALS_PATH, config.GMAIL_SCOPES
            )
            creds = flow.run_local_server(port=0)
        with open(config.TOKEN_PATH, "w") as f:
            f.write(creds.to_json())
    return build("gmail", "v1", credentials=creds)

def get_contacts_from_sheets():
    """Read contacts from Google Sheets via Service Account."""
    gc = gspread.service_account(filename=config.GOOGLE_SA_JSON)
    sh = gc.open_by_key(config.SPREADSHEET_ID)
    ws = sh.worksheet(config.SHEET_NAME)
    records = ws.get_all_records()
    if config.FILTER_STATUS != "All":
        records = [r for r in records
                   if r.get(config.STATUS_COLUMN) == config.FILTER_STATUS]
    return records[:config.SEND_LIMIT]

def is_valid_email(email: str) -> bool:
    return bool(re.match(r"[^@]+@[^@]+\\.[^@]+", email))

def render_template(template_name: str, data: dict) -> str:
    env = Environment(loader=FileSystemLoader("templates"))
    tpl = env.get_template(template_name)
    return tpl.render(**data)

def create_message(to, subject, html_body, attachment_path=None):
    msg = MIMEMultipart("related")
    msg["From"] = f"{config.SENDER_NAME} <{config.SENDER_EMAIL}>"
    msg["To"] = to
    msg["Subject"] = subject
    msg.attach(MIMEText(html_body, "html", "utf-8"))
    if attachment_path and os.path.exists(attachment_path):
        with open(attachment_path, "rb") as f:
            part = MIMEBase("application", "octet-stream")
            part.set_payload(f.read())
        encoders.encode_base64(part)
        part.add_header("Content-Disposition",
                        f"attachment; filename={os.path.basename(attachment_path)}")
        msg.attach(part)
    raw = base64.urlsafe_b64encode(msg.as_bytes()).decode()
    return {"raw": raw}

def send_email(service, to, subject, html_body, attachment_path=None):
    message = create_message(to, subject, html_body, attachment_path)
    service.users().messages().send(userId="me", body=message).execute()

def update_status_in_sheets(email: str, status: str):
    gc = gspread.service_account(filename=config.GOOGLE_SA_JSON)
    sh = gc.open_by_key(config.SPREADSHEET_ID)
    ws = sh.worksheet(config.SHEET_NAME)
    cell = ws.find(email)
    if cell:
        headers = ws.row_values(1)
        status_col = headers.index(config.STATUS_COLUMN) + 1
        ws.update_cell(cell.row, status_col, status)

def log_to_csv(row: dict):
    file_exists = os.path.exists(config.LOG_FILE)
    with open(config.LOG_FILE, "a", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=row.keys())
        if not file_exists:
            w.writeheader()
        w.writerow(row)

def run_campaign(template_name: str, subject_tpl: str, attachment_path=None):
    print("\\n🚀 Email Automation System")
    print("=" * 50)
    service = get_gmail_service()
    contacts = get_contacts_from_sheets()
    print(f"📋 Found {len(contacts)} contacts")

    sent, errors = 0, 0
    for i, contact in enumerate(contacts, 1):
        email = contact.get("Email", "")
        name = contact.get("Name", "")
        company = contact.get("Company", "")
        custom_field = contact.get("Custom Field", "")

        if not is_valid_email(email):
            print(f"  [{i}/{len(contacts)}] ✗ Invalid email: {email}")
            errors += 1
            log_to_csv({"email": email, "name": name, "status": "error",
                        "error": "Invalid email", "sent_at": datetime.now().isoformat()})
            continue

        try:
            data = {"name": name, "company": company, "custom_field": custom_field, "email": email}
            html_body = render_template(template_name, data)
            subject = subject_tpl.replace("{{name}}", name).replace("{{company}}", company)
            send_email(service, email, subject, html_body, attachment_path)
            update_status_in_sheets(email, "Sent")
            log_to_csv({"email": email, "name": name, "status": "sent",
                        "error": "", "sent_at": datetime.now().isoformat()})
            sent += 1
            print(f"  [{i}/{len(contacts)}] ✓ Sent: {name} <{email}>")
        except Exception as e:
            errors += 1
            log_to_csv({"email": email, "name": name, "status": "error",
                        "error": str(e), "sent_at": datetime.now().isoformat()})
            print(f"  [{i}/{len(contacts)}] ✗ Error: {email} — {e}")

        if i < len(contacts):
            delay = random.uniform(config.DELAY_MIN, config.DELAY_MAX)
            time.sleep(delay)

    print("\\n" + "=" * 50)
    print(f"✅ Sent: {sent} | ❌ Errors: {errors} | 📊 Success rate: {int(sent/(sent+errors)*100) if sent+errors else 0}%")
    print(f"📄 Log saved: {config.LOG_FILE}\\n")

if __name__ == "__main__":
    run_campaign(
        template_name="invitation.html",
        subject_tpl="Invitation: {{name}}, we welcome you to TechConf 2025!"
    )`,
  },
  {
    name: 'requirements.txt',
    description: 'Python dependencies',
    icon: <FileCode size={14} />,
    color: 'green',
    content: `google-auth==2.27.0
google-auth-oauthlib==1.2.0
google-auth-httplib2==0.2.0
google-api-python-client==2.116.0
gspread==6.0.2
jinja2==3.1.3
python-dotenv==1.0.1`,
  },
  {
    name: '.env.example',
    description: 'Environment variables template',
    icon: <Key size={14} />,
    color: 'amber',
    content: `# Gmail API
SENDER_NAME=Your Name
SENDER_EMAIL=you@gmail.com
CREDENTIALS_PATH=credentials.json
TOKEN_PATH=token.json
ADMIN_EMAIL=admin@example.com

# Google Sheets
SPREADSHEET_ID=your_spreadsheet_id_here
SHEET_NAME=Sheet1
GOOGLE_SA_JSON=service_account.json
STATUS_COLUMN=Status
FILTER_STATUS=Active

# Sending Settings
DELAY_MIN=5
DELAY_MAX=10
SEND_LIMIT=50
LOG_FILE=email_log.csv
RETRY_ON_ERROR=false`,
  },
];

const README_STEPS = [
  {
    num: 1, title: 'Google Cloud Console', color: 'blue',
    steps: [
      'Go to console.cloud.google.com',
      'Create a new project (or select existing)',
      'Go to APIs & Services → Enable APIs',
      'Enable: Gmail API and Google Sheets API',
    ],
  },
  {
    num: 2, title: 'OAuth 2.0 Credentials', color: 'indigo',
    steps: [
      'APIs & Services → Credentials → Create Credentials',
      'Select: OAuth 2.0 Client ID',
      'Application type: Desktop app',
      'Download credentials.json to project folder',
    ],
  },
  {
    num: 3, title: 'Service Account (Sheets)', color: 'violet',
    steps: [
      'Credentials → Create Credentials → Service Account',
      'Give it a name, download JSON (→ service_account.json)',
      'Open the sheet → Share → add service account email',
      'Permission: Editor (to write status back)',
    ],
  },
  {
    num: 4, title: 'Install Dependencies', color: 'emerald',
    steps: [
      'python -m venv venv',
      'source venv/bin/activate  # Windows: venv\\Scripts\\activate',
      'pip install -r requirements.txt',
      'cp .env.example .env && fill in the values',
    ],
  },
  {
    num: 5, title: 'First Run', color: 'orange',
    steps: [
      'python email_sender.py',
      'Browser will open for Google authorization — allow access',
      'token.json will be created automatically',
      'Subsequent runs — no browser needed (auto token refresh)',
    ],
  },
];

const colorMap: Record<string, string> = {
  blue: 'bg-blue-100 text-blue-700 border-blue-200',
  indigo: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  violet: 'bg-violet-100 text-violet-700 border-violet-200',
  emerald: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  orange: 'bg-orange-100 text-orange-700 border-orange-200',
  amber: 'bg-amber-100 text-amber-700 border-amber-200',
  green: 'bg-green-100 text-green-700 border-green-200',
};

const dotMap: Record<string, string> = {
  blue: 'bg-blue-500', indigo: 'bg-indigo-500', violet: 'bg-violet-500',
  emerald: 'bg-emerald-500', orange: 'bg-orange-500', amber: 'bg-amber-500', green: 'bg-green-500',
};

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<TabKey>('gmail');
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});
  const [values, setValues] = useState<Record<string, string | boolean>>({
    senderName: 'Your Name',
    senderEmail: '',
    credentialsPath: 'credentials.json',
    tokenPath: 'token.json',
    adminEmail: '',
    spreadsheetId: '',
    sheetName: 'Sheet1',
    serviceAccountPath: 'service_account.json',
    statusCol: 'Status',
    filterStatus: 'Active',
    delayMin: '5',
    delayMax: '10',
    sendLimit: '50',
    logFile: 'email_log.csv',
    retryOnError: false,
    notifyAdmin: false,
    notifyOnError: true,
  });
  const [saved, setSaved] = useState(false);
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const [expandedFile, setExpandedFile] = useState<string | null>('config.py');

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const copyToClipboard = async (text: string, key: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedFile(key);
    setTimeout(() => setCopiedFile(null), 2000);
  };

  const downloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  };

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'gmail', label: 'Gmail API', icon: <Mail size={15} /> },
    { key: 'sheets', label: 'Google Sheets', icon: <Database size={15} /> },
    { key: 'sending', label: 'Sending', icon: <Clock size={15} /> },
    { key: 'notifications', label: 'Notifications', icon: <Bell size={15} /> },
    { key: 'python', label: 'Python Code', icon: <Terminal size={15} /> },
  ];

  const renderField = (field: SettingField) => {
    const val = values[field.key];
    const isVisible = showSecrets[field.key];

    if (field.type === 'toggle') {
      return (
        <div key={field.key} className="flex items-center justify-between py-3 border-b border-slate-50 last:border-0">
          <div>
            <div className="text-sm font-medium text-slate-700">{field.label}</div>
            {field.hint && <div className="text-xs text-slate-400 mt-0.5">{field.hint}</div>}
            {field.env && <code className="text-xs text-violet-600 bg-violet-50 px-1.5 py-0.5 rounded mt-1 inline-block">{field.env}</code>}
          </div>
          <button
            onClick={() => setValues(v => ({ ...v, [field.key]: !v[field.key] }))}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${val ? 'bg-indigo-500' : 'bg-slate-200'}`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${val ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>
      );
    }

    if (field.type === 'select') {
      return (
        <div key={field.key} className="space-y-1.5 py-3 border-b border-slate-50 last:border-0">
          <label className="text-sm font-medium text-slate-700">{field.label}</label>
          {field.env && <code className="block text-xs text-violet-600 bg-violet-50 px-1.5 py-0.5 rounded w-fit">{field.env}</code>}
          <select
            value={val as string}
            onChange={e => setValues(v => ({ ...v, [field.key]: e.target.value }))}
            className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white"
          >
            {field.options?.map(o => <option key={o}>{o}</option>)}
          </select>
        </div>
      );
    }

    return (
      <div key={field.key} className="space-y-1.5 py-3 border-b border-slate-50 last:border-0">
        <label className="text-sm font-medium text-slate-700">{field.label}</label>
        {field.env && <code className="block text-xs text-violet-600 bg-violet-50 px-1.5 py-0.5 rounded w-fit">{field.env}</code>}
        <div className="relative">
          <input
            type={field.type === 'password' && !isVisible ? 'password' : field.type === 'number' ? 'number' : 'text'}
            value={val as string}
            placeholder={field.placeholder}
            onChange={e => setValues(v => ({ ...v, [field.key]: e.target.value }))}
            className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
          {field.type === 'password' && (
            <button
              onClick={() => setShowSecrets(s => ({ ...s, [field.key]: !s[field.key] }))}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              {isVisible ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          )}
        </div>
        {field.hint && <p className="text-xs text-slate-400">{field.hint}</p>}
      </div>
    );
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Settings className="text-indigo-600" size={26} />
            System Settings
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Configure Gmail API, Google Sheets and sending parameters
          </p>
        </div>
        <button
          onClick={handleSave}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            saved
              ? 'bg-emerald-500 text-white scale-95'
              : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}
        >
          {saved ? <CheckCircle size={15} /> : <Save size={15} />}
          {saved ? 'Saved!' : 'Save Settings'}
        </button>
      </div>

      {/* Security Banner */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4">
        <Shield size={18} className="text-amber-600 mt-0.5 shrink-0" />
        <div className="text-sm">
          <span className="font-semibold text-amber-800">Security:</span>
          <span className="text-amber-700 ml-1">
            Never store credentials.json and .env in public repositories!
            Add them to <code className="bg-amber-100 px-1 rounded">.gitignore</code>.
            Use environment variables on the server.
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl overflow-x-auto">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
              activeTab === t.key
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'gmail' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Mail size={16} className="text-indigo-500" />
              Gmail API Settings
            </h3>
            {GMAIL_FIELDS.map(renderField)}
          </div>
          <div className="space-y-4">
            {/* OAuth Flow */}
            <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-5">
              <h4 className="font-semibold text-indigo-800 mb-3 flex items-center gap-2">
                <Key size={15} />
                OAuth 2.0 Flow
              </h4>
              <div className="space-y-2">
                {[
                  'User runs the script',
                  'Browser opens → sign in to Google',
                  'Grant permission for gmail.send',
                  'token.json is saved locally',
                  'Next runs — fully automatic',
                ].map((s, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-indigo-700">
                    <div className="w-5 h-5 rounded-full bg-indigo-200 text-indigo-700 text-xs flex items-center justify-center font-bold shrink-0">{i + 1}</div>
                    {s}
                  </div>
                ))}
              </div>
            </div>
            {/* Gmail Limits */}
            <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
              <h4 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                <AlertTriangle size={15} className="text-amber-500" />
                Gmail API Limits
              </h4>
              <div className="space-y-2 text-sm">
                {[
                  { label: 'Free Gmail account', value: '500 / day', warn: true },
                  { label: 'Google Workspace', value: '2,000 / day', warn: false },
                  { label: 'Quota per second', value: '250 / sec', warn: false },
                  { label: 'Recommended limit', value: '≤ 50 / run', warn: false },
                ].map(l => (
                  <div key={l.label} className="flex items-center justify-between py-1.5 border-b border-slate-50 last:border-0">
                    <span className="text-slate-600">{l.label}</span>
                    <span className={`font-medium text-xs px-2 py-0.5 rounded-full ${l.warn ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>{l.value}</span>
                  </div>
                ))}
              </div>
            </div>
            <a
              href="https://console.cloud.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-800 font-medium"
            >
              <ExternalLink size={14} />
              Google Cloud Console →
            </a>
          </div>
        </div>
      )}

      {activeTab === 'sheets' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Database size={16} className="text-emerald-500" />
              Google Sheets Settings
            </h3>
            {SHEETS_FIELDS.map(renderField)}
          </div>
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-5">
              <h4 className="font-semibold text-emerald-800 mb-3">Table Structure</h4>
              <div className="overflow-x-auto rounded-lg border border-emerald-200 bg-white">
                <table className="w-full text-xs">
                  <thead className="bg-emerald-100">
                    <tr>
                      {['Email', 'Name', 'Company', 'Status', 'Custom Field'].map(h => (
                        <th key={h} className="px-3 py-2 text-left font-semibold text-emerald-800">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['john@corp.com', 'John Smith', 'TechCorp', 'Active', 'CTO'],
                      ['anna@design.io', 'Anna Johnson', 'Studio', 'Active', 'CEO'],
                      ['test@old.net', 'Test User', 'Old Inc', 'Inactive', 'Manager'],
                    ].map((row, i) => (
                      <tr key={i} className="border-t border-emerald-50">
                        {row.map((cell, j) => (
                          <td key={j} className={`px-3 py-1.5 text-slate-600 ${j === 3 && cell === 'Active' ? 'text-emerald-600 font-medium' : ''}`}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-emerald-700 mt-2">
                After sending, status is automatically updated to <strong>Sent</strong>
              </p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
              <h4 className="font-semibold text-slate-800 mb-2">How to find Spreadsheet ID</h4>
              <div className="bg-slate-900 rounded-lg p-3 text-xs font-mono text-slate-300 overflow-x-auto">
                <div className="text-slate-500">{'# Your spreadsheet URL:'}</div>
                <div className="text-emerald-400 break-all">https://docs.google.com/spreadsheets/d/<span className="text-yellow-400 font-bold">1BxiMVs0XRA5...</span>/edit</div>
                <div className="text-slate-500 mt-2">{'# That is your SPREADSHEET_ID'}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'sending' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Clock size={16} className="text-violet-500" />
              Sending Parameters
            </h3>
            {SENDING_FIELDS.map(renderField)}
          </div>
          <div className="space-y-4">
            <div className="rounded-xl border border-violet-100 bg-violet-50 p-5">
              <h4 className="font-semibold text-violet-800 mb-3 flex items-center gap-2">
                <Zap size={15} />
                Campaign Time Estimate
              </h4>
              {(() => {
                const min = Number(values.delayMin) || 5;
                const max = Number(values.delayMax) || 10;
                const limit = Number(values.sendLimit) || 50;
                const avgDelay = (min + max) / 2;
                const totalMin = Math.ceil((limit * avgDelay) / 60);
                return (
                  <div className="space-y-2 text-sm">
                    {[
                      { label: 'Number of emails', value: limit },
                      { label: 'Average delay', value: `${avgDelay} sec` },
                      { label: 'Estimated time', value: `~${totalMin} min` },
                    ].map(r => (
                      <div key={r.label} className="flex justify-between py-1.5 border-b border-violet-100 last:border-0">
                        <span className="text-violet-700">{r.label}</span>
                        <span className="font-bold text-violet-900">{r.value}</span>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
            <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
              <h4 className="font-semibold text-slate-800 mb-3">CSV Log Structure</h4>
              <div className="bg-slate-900 rounded-lg p-3 text-xs font-mono text-slate-300 overflow-x-auto">
                <div className="text-amber-400">email,name,status,error,sent_at</div>
                <div className="text-emerald-400">john@corp.com,John,sent,,2025-01-15T14:30:05</div>
                <div className="text-red-400">bad@x,Test,error,Invalid email,2025-01-15T14:30:06</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Bell size={16} className="text-rose-500" />
              Notifications
            </h3>
            {[
              { label: 'Email admin on completion', key: 'notifyAdmin', type: 'toggle' as const, env: 'NOTIFY_ADMIN' },
              { label: 'Notify on errors', key: 'notifyOnError', type: 'toggle' as const, env: 'NOTIFY_ON_ERROR' },
              { label: 'Admin email address', key: 'adminEmail', type: 'text' as const, placeholder: 'admin@example.com', env: 'ADMIN_EMAIL' },
            ].map(renderField)}
          </div>
          <div className="rounded-xl border border-rose-100 bg-rose-50 p-5">
            <h4 className="font-semibold text-rose-800 mb-3">Final Report Preview</h4>
            <div className="bg-white rounded-xl border border-rose-200 p-4 text-sm space-y-1 font-mono">
              <div className="text-slate-500">{'Subject: Campaign Report — 2025-01-15'}</div>
              <div className="border-t border-slate-100 mt-2 pt-2">
                <div>📊 Campaign completed</div>
                <div className="text-emerald-600">✅ Sent: 47</div>
                <div className="text-red-500">❌ Errors: 3</div>
                <div>📈 Success rate: 94%</div>
                <div>⏱ Duration: 6 min 32 sec</div>
                <div className="text-slate-400 text-xs mt-2">Attached: email_log.csv</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'python' && (
        <div className="space-y-5">
          {/* README Steps */}
          <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
            <h3 className="font-semibold text-slate-800 mb-5 flex items-center gap-2">
              <Info size={16} className="text-indigo-500" />
              README: Step-by-Step Gmail API Setup
            </h3>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {README_STEPS.map((step) => (
                <div key={step.num} className={`rounded-xl border p-4 ${colorMap[step.color]}`}>
                  <div className="flex items-center gap-2 mb-3">
                    <div className={`w-7 h-7 rounded-full ${dotMap[step.color]} text-white text-sm font-bold flex items-center justify-center`}>
                      {step.num}
                    </div>
                    <span className="font-semibold text-sm">{step.title}</span>
                  </div>
                  <ol className="space-y-1.5">
                    {step.steps.map((s, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs">
                        <ChevronRight size={12} className="mt-0.5 shrink-0 opacity-60" />
                        <span className="font-mono">{s}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </div>

          {/* Python Files */}
          <div className="space-y-3">
            <h3 className="font-semibold text-slate-800 flex items-center gap-2">
              <Terminal size={16} className="text-slate-500" />
              Source Code
            </h3>
            {PYTHON_FILES.map((file) => (
              <div key={file.name} className="rounded-xl border border-slate-100 bg-white shadow-sm overflow-hidden">
                <button
                  onClick={() => setExpandedFile(expandedFile === file.name ? null : file.name)}
                  className="w-full flex items-center justify-between px-5 py-4 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-1.5 rounded-lg border ${colorMap[file.color]}`}>
                      {file.icon}
                    </div>
                    <div className="text-left">
                      <div className="font-semibold text-slate-800 font-mono text-sm">{file.name}</div>
                      <div className="text-xs text-slate-400">{file.description}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={e => { e.stopPropagation(); copyToClipboard(file.content, file.name); }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                      title="Copy"
                    >
                      {copiedFile === file.name ? <CheckCircle size={14} className="text-emerald-500" /> : <Copy size={14} />}
                    </button>
                    <button
                      onClick={e => { e.stopPropagation(); downloadFile(file.name, file.content); }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                      title="Download"
                    >
                      <Download size={14} />
                    </button>
                    <ChevronRight
                      size={16}
                      className={`text-slate-400 transition-transform ${expandedFile === file.name ? 'rotate-90' : ''}`}
                    />
                  </div>
                </button>
                {expandedFile === file.name && (
                  <div className="border-t border-slate-100">
                    <div className="flex items-center justify-between px-5 py-2 bg-slate-900">
                      <div className="flex gap-1.5">
                        <div className="w-3 h-3 rounded-full bg-red-400" />
                        <div className="w-3 h-3 rounded-full bg-amber-400" />
                        <div className="w-3 h-3 rounded-full bg-emerald-400" />
                      </div>
                      <span className="text-xs text-slate-400 font-mono">{file.name}</span>
                      <button
                        onClick={() => copyToClipboard(file.content, file.name + '_expanded')}
                        className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
                      >
                        <Copy size={11} />
                        {copiedFile === file.name + '_expanded' ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                    <pre className="bg-slate-900 text-slate-300 text-xs p-5 overflow-x-auto max-h-96 leading-relaxed font-mono">
                      <code>{file.content}</code>
                    </pre>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Quick Commands */}
          <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Globe size={16} className="text-slate-500" />
              Quick Start Commands
            </h3>
            <div className="space-y-2">
              {[
                { cmd: 'git clone https://github.com/your/email-automation && cd email-automation', comment: '# Clone repository' },
                { cmd: 'python -m venv venv && source venv/bin/activate', comment: '# Virtual environment' },
                { cmd: 'pip install -r requirements.txt', comment: '# Install dependencies' },
                { cmd: 'cp .env.example .env && nano .env', comment: '# Configure settings' },
                { cmd: 'python email_sender.py', comment: '# Launch campaign' },
              ].map(({ cmd, comment }, i) => (
                <div key={i} className="group flex items-center gap-3 bg-slate-900 rounded-lg px-4 py-2.5">
                  <span className="text-slate-500 select-none">$</span>
                  <code className="flex-1 text-xs text-emerald-400 font-mono">{cmd}</code>
                  <span className="text-slate-600 text-xs font-mono hidden group-hover:block">{comment}</span>
                  <button
                    onClick={() => copyToClipboard(cmd, `cmd_${i}`)}
                    className="shrink-0 text-slate-600 hover:text-white transition-colors"
                  >
                    {copiedFile === `cmd_${i}` ? <CheckCircle size={12} className="text-emerald-400" /> : <Copy size={12} />}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
