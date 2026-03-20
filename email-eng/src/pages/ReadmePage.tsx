import React, { useState } from 'react';
import {
  BookOpen, Terminal, Shield, AlertTriangle, CheckCircle,
  Copy, ChevronDown, ChevronRight, ExternalLink, Download,
  FileText, Settings, Database, Mail, Key, Globe, Zap
} from 'lucide-react';

const Section: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode; defaultOpen?: boolean }> = ({
  title, icon, children, defaultOpen = false
}) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-4">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="text-indigo-600">{icon}</div>
          <span className="font-semibold text-slate-800 text-base">{title}</span>
        </div>
        {open ? <ChevronDown className="w-5 h-5 text-slate-400" /> : <ChevronRight className="w-5 h-5 text-slate-400" />}
      </button>
      {open && <div className="px-5 pb-5 border-t border-slate-100">{children}</div>}
    </div>
  );
};

const CodeBlock: React.FC<{ code: string; lang?: string }> = ({ code, lang = 'bash' }) => {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="relative bg-slate-900 rounded-lg overflow-hidden my-3">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-800 border-b border-slate-700">
        <span className="text-xs text-slate-400 font-mono">{lang}</span>
        <button onClick={copy} className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors">
          {copied ? <><CheckCircle className="w-3.5 h-3.5 text-green-400" /><span className="text-green-400">Copied!</span></> : <><Copy className="w-3.5 h-3.5" /><span>Copy</span></>}
        </button>
      </div>
      <pre className="p-4 text-sm text-slate-300 font-mono overflow-x-auto leading-relaxed whitespace-pre-wrap">{code}</pre>
    </div>
  );
};

const Step: React.FC<{ num: number; title: string; children: React.ReactNode }> = ({ num, title, children }) => (
  <div className="flex gap-4 mb-6">
    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">
      {num}
    </div>
    <div className="flex-1">
      <h4 className="font-semibold text-slate-800 mb-2 text-base">{title}</h4>
      <div className="text-slate-600 text-sm leading-relaxed">{children}</div>
    </div>
  </div>
);

const Badge: React.FC<{ color: string; children: React.ReactNode }> = ({ color, children }) => {
  const colors: Record<string, string> = {
    green: 'bg-green-100 text-green-700',
    red: 'bg-red-100 text-red-700',
    yellow: 'bg-yellow-100 text-yellow-700',
    blue: 'bg-blue-100 text-blue-700',
    purple: 'bg-purple-100 text-purple-700',
  };
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[color]}`}>{children}</span>;
};

export const ReadmePage: React.FC = () => {
  const downloadReadme = () => {
    const link = document.createElement('a');
    link.href = '/README.md';
    link.download = 'README.md';
    link.click();
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Hero */}
      <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-violet-700 rounded-2xl p-8 mb-8 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 right-4 text-8xl">📧</div>
          <div className="absolute bottom-4 left-4 text-6xl">⚙️</div>
        </div>
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <BookOpen className="w-8 h-8" />
            <h1 className="text-3xl font-bold">README & Documentation</h1>
          </div>
          <p className="text-indigo-100 text-lg mb-6">
            Complete setup guide for Email Automation System with Gmail API and Google Sheets
          </p>
          <div className="flex flex-wrap gap-3">
            <Badge color="green">Gmail API</Badge>
            <Badge color="blue">Google Sheets</Badge>
            <Badge color="purple">Python 3.10+</Badge>
            <Badge color="yellow">OAuth 2.0</Badge>
            <Badge color="red">Jinja2 Templates</Badge>
          </div>
          <button
            onClick={downloadReadme}
            className="mt-6 flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm px-5 py-2.5 rounded-lg text-sm font-medium transition-colors border border-white/30"
          >
            <Download className="w-4 h-4" />
            Download README.md
          </button>
        </div>
      </div>

      {/* Quick Start Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { icon: <Globe className="w-5 h-5" />, title: 'Google Cloud', desc: 'Create a project', color: 'blue' },
          { icon: <Key className="w-5 h-5" />, title: 'OAuth 2.0', desc: 'Configure access', color: 'purple' },
          { icon: <Database className="w-5 h-5" />, title: 'Google Sheets', desc: 'Prepare your data', color: 'green' },
          { icon: <Zap className="w-5 h-5" />, title: 'Launch', desc: 'python email_sender.py', color: 'orange' },
        ].map((item, i) => (
          <div key={i} className="bg-white rounded-xl border border-slate-200 p-4 text-center hover:shadow-md transition-shadow">
            <div className={`w-10 h-10 rounded-xl mx-auto mb-3 flex items-center justify-center ${
              item.color === 'blue' ? 'bg-blue-100 text-blue-600' :
              item.color === 'purple' ? 'bg-purple-100 text-purple-600' :
              item.color === 'green' ? 'bg-green-100 text-green-600' :
              'bg-orange-100 text-orange-600'
            }`}>
              {item.icon}
            </div>
            <div className="font-semibold text-slate-700 text-sm mb-1">Step {i+1}: {item.title}</div>
            <div className="text-slate-500 text-xs">{item.desc}</div>
          </div>
        ))}
      </div>

      {/* === SECTIONS === */}

      {/* Project Structure */}
      <Section title="📁 Project Structure" icon={<FileText className="w-5 h-5" />} defaultOpen={true}>
        <div className="mt-4">
          <CodeBlock lang="text" code={`email-automation/
├── config.py                  # All settings via .env
├── email_sender.py            # Core sending logic
├── sheets_reader.py           # Reading data from Google Sheets
├── logger.py                  # CSV logging
├── templates/
│   ├── invitation.html        # Invitation email template
│   └── reminder.html          # Reminder email template
├── logs/
│   └── send_log.csv           # Send log (auto-created)
├── credentials.json           # ⚠️ OAuth 2.0 — DO NOT commit to Git!
├── token.json                 # ⚠️ Access token — DO NOT commit!
├── .env                       # ⚠️ Environment variables — DO NOT commit!
├── .env.example               # Variables template (safe to commit)
├── .gitignore                 # Git exclusions
├── requirements.txt           # Python dependencies
└── README.md                  # This documentation`} />
          <div className="flex items-start gap-2 mt-3 p-3 bg-red-50 rounded-lg border border-red-200">
            <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
            <p className="text-red-700 text-sm">
              <strong>IMPORTANT:</strong> Files <code className="bg-red-100 px-1 rounded">credentials.json</code>,{' '}
              <code className="bg-red-100 px-1 rounded">token.json</code> and <code className="bg-red-100 px-1 rounded">.env</code>{' '}
              contain secret data. Never upload them to GitHub!
            </p>
          </div>
        </div>
      </Section>

      {/* Step 1: Google Cloud Console */}
      <Section title="☁️ Step 1: Google Cloud Console — Create a Project" icon={<Globe className="w-5 h-5" />} defaultOpen={true}>
        <div className="mt-4 space-y-2">
          <Step num={1} title="Create a project">
            Go to{' '}
            <a href="https://console.cloud.google.com" target="_blank" rel="noreferrer"
               className="text-indigo-600 hover:underline inline-flex items-center gap-1">
              console.cloud.google.com <ExternalLink className="w-3 h-3" />
            </a>
            {' '}→ Click <strong>"Select a project"</strong> → <strong>"New Project"</strong> → enter name{' '}
            <code className="bg-slate-100 px-1.5 py-0.5 rounded text-sm">email-automation</code> → <strong>"Create"</strong>
          </Step>
          <Step num={2} title='Enable Gmail API'>
            In the menu: <strong>"APIs &amp; Services"</strong> → <strong>"Library"</strong> → search{' '}
            <code className="bg-slate-100 px-1.5 py-0.5 rounded text-sm">Gmail API</code> → click → <strong>"Enable"</strong>
          </Step>
          <Step num={3} title='Enable Google Sheets API'>
            Again <strong>"Library"</strong> → search{' '}
            <code className="bg-slate-100 px-1.5 py-0.5 rounded text-sm">Google Sheets API</code> → <strong>"Enable"</strong>
          </Step>
          <Step num={4} title='Enable Google Drive API'>
            <strong>"Library"</strong> → search{' '}
            <code className="bg-slate-100 px-1.5 py-0.5 rounded text-sm">Google Drive API</code> → <strong>"Enable"</strong>
          </Step>
        </div>
      </Section>

      {/* Step 2: OAuth 2.0 */}
      <Section title="🔑 Step 2: Configure OAuth 2.0 Credentials" icon={<Key className="w-5 h-5" />} defaultOpen={true}>
        <div className="mt-4 space-y-2">
          <Step num={1} title='Configure OAuth Consent Screen'>
            <strong>"APIs &amp; Services"</strong> → <strong>"OAuth consent screen"</strong> → User Type: <strong>External</strong> → <strong>"Create"</strong>
            <ul className="mt-2 space-y-1 list-disc list-inside">
              <li>App name: <code className="bg-slate-100 px-1 rounded text-xs">Email Automation</code></li>
              <li>User support email: your Gmail</li>
              <li>Developer contact: your Gmail</li>
            </ul>
          </Step>
          <Step num={2} title='Add Scopes (permissions)'>
            Tab <strong>"Scopes"</strong> → <strong>"Add or Remove Scopes"</strong> → add:
            <CodeBlock lang="text" code={`https://www.googleapis.com/auth/gmail.send
https://www.googleapis.com/auth/spreadsheets
https://www.googleapis.com/auth/drive.readonly`} />
          </Step>
          <Step num={3} title='Add Test Users'>
            Tab <strong>"Test users"</strong> → <strong>"+ Add Users"</strong> → add your Gmail address → <strong>"Save"</strong>
          </Step>
          <Step num={4} title='Create OAuth Client ID'>
            <strong>"Credentials"</strong> → <strong>"+ Create Credentials"</strong> → <strong>"OAuth client ID"</strong>
            <ul className="mt-2 space-y-1 list-disc list-inside">
              <li>Application type: <strong>Desktop app</strong></li>
              <li>Name: <code className="bg-slate-100 px-1 rounded text-xs">Email Automation Desktop</code></li>
              <li>Click <strong>"Create"</strong></li>
              <li>Click <strong>"Download JSON"</strong></li>
              <li>Save as <code className="bg-slate-100 px-1 rounded text-xs">credentials.json</code> in project root</li>
            </ul>
          </Step>
        </div>
        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200 mt-2">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-4 h-4 text-blue-600" />
            <span className="font-semibold text-blue-800 text-sm">OAuth 2.0 Security</span>
          </div>
          <p className="text-blue-700 text-sm">
            OAuth 2.0 is safer than SMTP: no need to store account password, access can be revoked at any time,
            tokens are automatically refreshed every hour.
          </p>
        </div>
      </Section>

      {/* Step 3: Google Sheets */}
      <Section title="📊 Step 3: Configure Google Sheets" icon={<Database className="w-5 h-5" />}>
        <div className="mt-4">
          <Step num={1} title="Create a spreadsheet">
            Go to{' '}
            <a href="https://sheets.google.com" target="_blank" rel="noreferrer"
               className="text-indigo-600 hover:underline">sheets.google.com</a>
            {' '}→ Create a new spreadsheet → Name the first sheet <strong>"Contacts"</strong>
          </Step>
          <Step num={2} title="Table structure (row 1 — headers)">
            <div className="overflow-x-auto mt-2">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-indigo-50">
                    {['A: Email', 'B: Name', 'C: Company', 'D: Role', 'E: Status', 'F: SendStatus'].map(h => (
                      <th key={h} className="border border-slate-300 px-3 py-2 text-left font-semibold text-indigo-700">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['john@company.com', 'John Smith', 'TechCorp Ltd', 'CEO', 'Active', ''],
                    ['anna@design.io', 'Anna Johnson', 'Design Studio', 'Manager', 'Active', ''],
                    ['test@old.net', 'Test User', 'Old Inc', 'Dev', 'Inactive', ''],
                  ].map((row, i) => (
                    <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                      {row.map((cell, j) => (
                        <td key={j} className="border border-slate-200 px-3 py-1.5 text-slate-600">{cell || '—'}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Step>
          <Step num={3} title="Find your Spreadsheet ID">
            <CodeBlock lang="url" code={`https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms/edit
                                          ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
                                          This is your SPREADSHEET_ID — copy it into .env`} />
          </Step>
        </div>
      </Section>

      {/* Step 4: Installation */}
      <Section title="⚙️ Step 4: Installation & Configuration" icon={<Terminal className="w-5 h-5" />}>
        <div className="mt-4">
          <CodeBlock lang="bash" code={`# 1. Clone the repository
git clone https://github.com/yourusername/email-automation.git
cd email-automation

# 2. Create Python virtual environment
python -m venv venv

# Windows:
venv\\Scripts\\activate

# macOS / Linux:
source venv/bin/activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Copy the .env template
cp .env.example .env`} />

          <p className="text-slate-600 text-sm mt-3 mb-2">Fill in <code className="bg-slate-100 px-1.5 py-0.5 rounded">.env</code> with your data:</p>
          <CodeBlock lang=".env" code={`# ===== GOOGLE API =====
GOOGLE_CREDENTIALS_FILE=credentials.json
GOOGLE_TOKEN_FILE=token.json

# ===== GOOGLE SHEETS =====
SPREADSHEET_ID=YOUR_SPREADSHEET_ID_HERE
SHEET_NAME=Contacts

# ===== SENDING =====
SENDER_EMAIL=your-email@gmail.com
SENDER_NAME=Your Name

# ===== LIMITS =====
MAX_EMAILS_PER_RUN=50
DELAY_MIN_SECONDS=5
DELAY_MAX_SECONDS=10

# ===== TEMPLATE =====
TEMPLATE_NAME=invitation

# ===== STATUS FILTER =====
STATUS_FILTER=Active

# ===== ADMIN NOTIFICATIONS =====
ADMIN_EMAIL=admin@yourcompany.com
SEND_ADMIN_REPORT=true

# ===== LOGS =====
LOG_FILE=logs/send_log.csv`} />

          <div className="p-3 bg-green-50 border border-green-200 rounded-lg mt-3">
            <p className="text-green-700 text-sm">
              ✅ <strong>Tip:</strong> Use <code className="bg-green-100 px-1 rounded">.env.example</code> as a template.
              The <code className="bg-green-100 px-1 rounded">.env</code> file is added to .gitignore — it won't be committed to Git.
            </p>
          </div>
        </div>
      </Section>

      {/* Step 5: First Run */}
      <Section title="🚀 Step 5: First Run" icon={<Zap className="w-5 h-5" />}>
        <div className="mt-4">
          <CodeBlock lang="bash" code={`# Launch the campaign
python email_sender.py`} />
          <div className="space-y-3 mt-4">
            {[
              { icon: '🌐', title: 'Google browser will open', desc: 'On first run the system will ask you to authenticate with Google' },
              { icon: '✅', title: 'Grant access', desc: 'Click "Allow" for Gmail and Google Sheets. The token will be saved in token.json' },
              { icon: '📊', title: 'Reading contacts', desc: 'The system will read the spreadsheet and filter contacts by status "Active"' },
              { icon: '📧', title: 'Sending emails', desc: 'Emails are sent with a 5–10 sec delay. Progress is displayed in the console' },
              { icon: '📝', title: 'Updating statuses', desc: 'After each email, status is updated in Google Sheets and in logs/send_log.csv' },
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                <span className="text-xl">{item.icon}</span>
                <div>
                  <div className="font-medium text-slate-700 text-sm">{item.title}</div>
                  <div className="text-slate-500 text-xs mt-0.5">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
          <p className="text-slate-500 text-sm mt-4 italic">Sample console output:</p>
          <CodeBlock lang="console" code={`============================================================
  📧 EMAIL AUTOMATION SYSTEM
============================================================
🔐 Retrieving credentials...
✅ Gmail API connected
📊 Reading contacts from Google Sheets (filter: Active)...
📋 Contacts to send: 5
📝 Template: invitation
⏱️  Delay: 5–10 sec
📧 Sender: Your Name <your@gmail.com>
------------------------------------------------------------

[1/5] 👤 John Smith <john@company.com>
  ✅ Successfully sent
  ⏳ Pausing 7 sec...

[2/5] 👤 Anna Johnson <anna@design.io>
  ✅ Successfully sent
  ⏳ Pausing 5 sec...

============================================================
  📊 FINAL STATISTICS
============================================================
  ✅ Sent:         5
  ❌ Errors:       0
  📈 Success rate: 100.0%
  ⏱️  Duration:    0:01:12
  📄 Log:          logs/send_log.csv
============================================================`} />
        </div>
      </Section>

      {/* Gmail Limits */}
      <Section title="⚠️ Gmail API Limits" icon={<AlertTriangle className="w-5 h-5" />}>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-amber-50">
                <th className="border border-amber-200 px-4 py-2 text-left text-amber-800">Parameter</th>
                <th className="border border-amber-200 px-4 py-2 text-left text-amber-800">Free Gmail</th>
                <th className="border border-amber-200 px-4 py-2 text-left text-amber-800">Google Workspace</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Emails per day', '500', '2,000'],
                ['Emails per second', '10', '10'],
                ['Recipients per day', '500', '10,000'],
                ['Max message size', '25 MB', '25 MB'],
                ['Recommended limit per run', '50', '200'],
                ['Recommended delay', '5–10 sec', '2–5 sec'],
              ].map(([param, free, ws], i) => (
                <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                  <td className="border border-slate-200 px-4 py-2 text-slate-700 font-medium">{param}</td>
                  <td className="border border-slate-200 px-4 py-2 text-slate-600">{free}</td>
                  <td className="border border-slate-200 px-4 py-2 text-green-700 font-medium">{ws}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-amber-700 text-sm">
              ⚠️ <strong>Ban protection:</strong> Exceeding the limit causes Gmail to temporarily block sending.
              A limit of 50 emails per run and a 5–10 second delay are the optimal safety settings.
            </p>
          </div>
        </div>
      </Section>

      {/* Troubleshooting */}
      <Section title="🛠️ Troubleshooting Common Issues" icon={<Settings className="w-5 h-5" />}>
        <div className="mt-4 space-y-3">
          {[
            {
              error: '❌ credentials.json not found',
              fix: 'Make sure credentials.json is in the project root. Re-download it: Google Cloud Console → Credentials → ⬇ Download JSON',
              cmd: null,
            },
            {
              error: '❌ Token has been expired or revoked',
              fix: 'Delete token.json and re-authenticate:',
              cmd: 'rm token.json\npython email_sender.py',
            },
            {
              error: '❌ PERMISSION_DENIED: insufficient authentication scopes',
              fix: 'Delete token.json. Check that all 3 Scopes are added in OAuth Consent Screen (Gmail, Sheets, Drive):',
              cmd: 'rm token.json\npython email_sender.py',
            },
            {
              error: '❌ SpreadsheetNotFound',
              fix: 'Check SPREADSHEET_ID in .env — copy the ID from your spreadsheet URL. Make sure your account has access to the sheet.',
              cmd: null,
            },
            {
              error: '❌ Daily sending quota exceeded',
              fix: 'Gmail has reached the 500 emails/day limit (free plan). Wait until the next day or upgrade to Google Workspace.',
              cmd: null,
            },
            {
              error: '❌ ModuleNotFoundError',
              fix: 'Virtual environment is not activated or dependencies are not installed:',
              cmd: 'source venv/bin/activate  # macOS/Linux\n# or\nvenv\\Scripts\\activate    # Windows\npip install -r requirements.txt',
            },
          ].map((item, i) => (
            <div key={i} className="bg-slate-50 rounded-lg border border-slate-200 p-4">
              <div className="font-mono text-red-600 font-medium text-sm mb-2">{item.error}</div>
              <p className="text-slate-600 text-sm mb-2">{item.fix}</p>
              {item.cmd && <CodeBlock lang="bash" code={item.cmd} />}
            </div>
          ))}
        </div>
      </Section>

      {/* Security */}
      <Section title="🔒 Security Best Practices" icon={<Shield className="w-5 h-5" />}>
        <div className="mt-4">
          <div className="grid md:grid-cols-2 gap-4">
            {[
              {
                title: '✅ DO',
                color: 'green',
                items: [
                  'Use OAuth 2.0 (not SMTP with password)',
                  'Store secrets in .env file',
                  'Add credentials.json to .gitignore',
                  'Limit Scopes to the minimum required',
                  'Regularly check active tokens',
                  'Use delay between emails',
                ]
              },
              {
                title: '❌ DON\'T',
                color: 'red',
                items: [
                  'Commit credentials.json to Git',
                  'Store passwords in code',
                  'Send more than 500 emails/day',
                  'Ignore email validation errors',
                  'Run without delay between emails',
                  'Share token.json with others',
                ]
              },
            ].map((block, i) => (
              <div key={i} className={`p-4 rounded-lg border ${
                block.color === 'green'
                  ? 'bg-green-50 border-green-200'
                  : 'bg-red-50 border-red-200'
              }`}>
                <div className={`font-semibold text-sm mb-3 ${
                  block.color === 'green' ? 'text-green-800' : 'text-red-800'
                }`}>{block.title}</div>
                <ul className="space-y-1">
                  {block.items.map((item, j) => (
                    <li key={j} className={`text-sm ${
                      block.color === 'green' ? 'text-green-700' : 'text-red-700'
                    }`}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <p className="text-slate-600 text-sm font-medium mb-2">Correct .gitignore:</p>
            <CodeBlock lang=".gitignore" code={`# Google API credentials — NEVER commit!
credentials.json
token.json

# Environment variables
.env

# Python
venv/
__pycache__/
*.pyc

# Logs (optional)
logs/*.csv
logs/*.log`} />
          </div>
        </div>
      </Section>

      {/* requirements.txt */}
      <Section title="📦 requirements.txt" icon={<FileText className="w-5 h-5" />}>
        <div className="mt-4">
          <CodeBlock lang="txt" code={`# Google API
google-auth==2.23.4
google-auth-oauthlib==1.1.0
google-auth-httplib2==0.1.1
google-api-python-client==2.108.0

# Google Sheets
gspread==5.12.0

# Templates
jinja2==3.1.2

# Environment variables
python-dotenv==1.0.0

# Email validation
validate-email==1.3`} />
          <CodeBlock lang="bash" code={`# Install all dependencies
pip install -r requirements.txt

# Upgrade dependencies
pip install --upgrade -r requirements.txt

# Freeze current versions
pip freeze > requirements.txt`} />
        </div>
      </Section>

      {/* Links */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl p-6 text-white">
        <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
          <ExternalLink className="w-5 h-5" /> Useful Links
        </h3>
        <div className="grid md:grid-cols-2 gap-3">
          {[
            { title: 'Gmail API Documentation', url: 'https://developers.google.com/gmail/api' },
            { title: 'Google Sheets API', url: 'https://developers.google.com/sheets/api' },
            { title: 'gspread Documentation', url: 'https://docs.gspread.org' },
            { title: 'Google Cloud Console', url: 'https://console.cloud.google.com' },
            { title: 'OAuth 2.0 for Desktop Apps', url: 'https://developers.google.com/identity/protocols/oauth2/native-app' },
            { title: 'Jinja2 Documentation', url: 'https://jinja.palletsprojects.com' },
          ].map((link, i) => (
            <a key={i} href={link.url} target="_blank" rel="noreferrer"
               className="flex items-center gap-2 text-slate-300 hover:text-white text-sm hover:bg-white/10 px-3 py-2 rounded-lg transition-colors">
              <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
              {link.title}
            </a>
          ))}
        </div>
        <div className="mt-6 pt-4 border-t border-slate-700 flex items-center justify-between">
          <p className="text-slate-400 text-sm">
            <Mail className="w-4 h-4 inline mr-1" />
            Built with ❤️ using Email Automation System
          </p>
          <button
            onClick={downloadReadme}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Download className="w-4 h-4" />
            Download README.md
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReadmePage;
