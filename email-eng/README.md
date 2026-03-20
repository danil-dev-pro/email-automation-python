# 📧 Email Automation System

> Automated personalized email campaigns from Google Sheets using Gmail API

![Python](https://img.shields.io/badge/Python-3.10+-blue)
![Gmail API](https://img.shields.io/badge/Gmail-API-red)
![Google Sheets](https://img.shields.io/badge/Google-Sheets-green)
![License](https://img.shields.io/badge/license-MIT-brightgreen)

---

## 📁 Project Structure

```
email-automation/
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
└── README.md                  # This documentation
```

> **⚠️ IMPORTANT:** Files `credentials.json`, `token.json` and `.env` contain secret data. **Never upload them to GitHub!**

---

## ☁️ Step 1: Google Cloud Console — Create a Project

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Click **"Select a project"** → **"New Project"** → enter name `email-automation` → **"Create"**
3. In the menu: **"APIs & Services"** → **"Library"** → search `Gmail API` → **"Enable"**
4. Again **"Library"** → search `Google Sheets API` → **"Enable"**
5. **"Library"** → search `Google Drive API` → **"Enable"**

---

## 🔑 Step 2: Configure OAuth 2.0 Credentials

### 2.1 Configure OAuth Consent Screen
- **"APIs & Services"** → **"OAuth consent screen"** → User Type: **External** → **"Create"**
- App name: `Email Automation`
- User support email: your Gmail
- Developer contact: your Gmail

### 2.2 Add Scopes (permissions)
Tab **"Scopes"** → **"Add or Remove Scopes"** → add:
```
https://www.googleapis.com/auth/gmail.send
https://www.googleapis.com/auth/spreadsheets
https://www.googleapis.com/auth/drive.readonly
```

### 2.3 Add Test Users
Tab **"Test users"** → **"+ Add Users"** → add your Gmail address → **"Save"**

### 2.4 Create OAuth Client ID
- **"Credentials"** → **"+ Create Credentials"** → **"OAuth client ID"**
- Application type: **Desktop app**
- Name: `Email Automation Desktop`
- Click **"Create"** → **"Download JSON"**
- Save as `credentials.json` in project root

> **🔒 Security:** OAuth 2.0 is safer than SMTP — no need to store your account password, access can be revoked at any time, tokens auto-refresh every hour.

---

## 📊 Step 3: Configure Google Sheets

### 3.1 Create a spreadsheet
- Go to [sheets.google.com](https://sheets.google.com) → Create new spreadsheet
- Name the first sheet **"Contacts"**

### 3.2 Table structure (row 1 — headers)

| A: Email | B: Name | C: Company | D: Role | E: Status | F: SendStatus |
|---|---|---|---|---|---|
| john@company.com | John Smith | TechCorp | CEO | Active | |
| anna@design.io | Anna Johnson | Studio | Manager | Active | |
| test@old.net | Test User | Old Inc | Dev | Inactive | |

### 3.3 Find your Spreadsheet ID
```
https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms/edit
                                        ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
                                        This is your SPREADSHEET_ID — copy it into .env
```

---

## ⚙️ Step 4: Installation & Configuration

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/email-automation.git
cd email-automation

# 2. Create Python virtual environment
python -m venv venv

# Windows:
venv\Scripts\activate

# macOS / Linux:
source venv/bin/activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Copy the .env template
cp .env.example .env
```

### Fill in `.env` with your data:

```env
# ===== GOOGLE API =====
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
LOG_FILE=logs/send_log.csv
```

> ✅ **Tip:** The `.env` file is in `.gitignore` — it will never be committed to Git.

---

## 🚀 Step 5: First Run

```bash
python email_sender.py
```

### What happens:
1. 🌐 **Browser opens** — on first run, Google will ask you to authenticate
2. ✅ **Grant access** — click "Allow" for Gmail and Google Sheets. Token saved in `token.json`
3. 📊 **Reading contacts** — system reads the spreadsheet and filters by `Active` status
4. 📧 **Sending emails** — emails sent with 5–10 sec delay, progress shown in console
5. 📝 **Updating statuses** — after each email, status updated in Google Sheets and `logs/send_log.csv`

### Sample console output:
```
============================================================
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
============================================================
```

---

## ⚠️ Gmail API Limits

| Parameter | Free Gmail | Google Workspace |
|---|---|---|
| Emails per day | **500** | 2,000 |
| Emails per second | 10 | 10 |
| Recipients per day | 500 | 10,000 |
| Max message size | 25 MB | 25 MB |
| **Recommended limit per run** | **50** | 200 |
| **Recommended delay** | **5–10 sec** | 2–5 sec |

> ⚠️ **Ban protection:** Exceeding the limit causes Gmail to temporarily block sending. A limit of 50 emails per run and a 5–10 second delay are the optimal safety settings.

---

## 🛠️ Troubleshooting

### ❌ credentials.json not found
Make sure `credentials.json` is in the project root. Re-download:
> Google Cloud Console → Credentials → ⬇ Download JSON

### ❌ Token has been expired or revoked
```bash
rm token.json
python email_sender.py
```

### ❌ PERMISSION_DENIED: insufficient authentication scopes
```bash
rm token.json
python email_sender.py
```
Check that all 3 Scopes are added in OAuth Consent Screen (Gmail, Sheets, Drive).

### ❌ SpreadsheetNotFound
Check `SPREADSHEET_ID` in `.env` — copy the ID from your spreadsheet URL. Verify your account has access.

### ❌ Daily sending quota exceeded
Gmail has reached the 500 emails/day limit (free plan). Wait until the next day or upgrade to Google Workspace.

### ❌ ModuleNotFoundError
```bash
source venv/bin/activate  # macOS/Linux
# or
venv\Scripts\activate     # Windows
pip install -r requirements.txt
```

---

## 🔒 Security Best Practices

### ✅ DO
- Use OAuth 2.0 (not SMTP with password)
- Store secrets in `.env` file
- Add `credentials.json` to `.gitignore`
- Limit Scopes to minimum required
- Regularly review active tokens
- Use delay between emails

### ❌ DON'T
- Commit `credentials.json` to Git
- Store passwords in code
- Send more than 500 emails/day
- Ignore email validation errors
- Run without delay between emails
- Share `token.json` with others

### Correct `.gitignore`:
```gitignore
# Google API credentials — NEVER commit!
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
logs/*.log
```

---

## 📦 requirements.txt

```txt
# Google API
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
validate-email==1.3
```

```bash
# Install all dependencies
pip install -r requirements.txt

# Upgrade dependencies
pip install --upgrade -r requirements.txt

# Freeze current versions
pip freeze > requirements.txt
```

---

## 🔗 Useful Links

- [Gmail API Documentation](https://developers.google.com/gmail/api)
- [Google Sheets API](https://developers.google.com/sheets/api)
- [gspread Documentation](https://docs.gspread.org)
- [Google Cloud Console](https://console.cloud.google.com)
- [OAuth 2.0 for Desktop Apps](https://developers.google.com/identity/protocols/oauth2/native-app)
- [Jinja2 Documentation](https://jinja.palletsprojects.com)

---

Built with ❤️ using Email Automation System
