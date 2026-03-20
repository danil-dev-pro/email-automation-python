import { useState, useCallback } from 'react';
import { Contact, SendLog, EmailTemplate, CampaignSummary } from '../types';

// Demo data
const demoContacts: Contact[] = [
  { id: '1', email: 'john.smith@techcorp.com', name: 'John Smith', company: 'TechCorp', status: 'Active', customField: 'CTO' },
  { id: '2', email: 'anna.johnson@designstudio.com', name: 'Anna Johnson', company: 'DesignStudio', status: 'Active', customField: 'CEO' },
  { id: '3', email: 'david.brown@startup.io', name: 'David Brown', company: 'StartupIO', status: 'Active', customField: 'Product Manager' },
  { id: '4', email: 'maria.davis@bigdata.com', name: 'Maria Davis', company: 'BigData Inc', status: 'Inactive', customField: 'Data Scientist' },
  { id: '5', email: 'alex.wilson@cloudserv.com', name: 'Alex Wilson', company: 'CloudServ', status: 'Sent', customField: 'DevOps Lead', lastSent: '2025-01-15 14:30' },
  { id: '6', email: 'elena.martinez@marketing.pro', name: 'Elena Martinez', company: 'MarketingPro', status: 'Active', customField: 'Marketing Director' },
  { id: '7', email: 'james.taylor@fintech.com', name: 'James Taylor', company: 'FinTech Solutions', status: 'Error', customField: 'CFO' },
  { id: '8', email: 'olivia.anderson@ecommerce.com', name: 'Olivia Anderson', company: 'E-Commerce Plus', status: 'Active', customField: 'Head of Sales' },
  { id: '9', email: 'nick.thomas@ai-lab.io', name: 'Nick Thomas', company: 'AI Lab', status: 'Active', customField: 'ML Engineer' },
  { id: '10', email: 'test@invalid', name: 'Bad Email', company: 'Test', status: 'Active', customField: 'Test' },
  { id: '11', email: 'julia.moore@healthcare.com', name: 'Julia Moore', company: 'HealthCare Corp', status: 'Bounced', customField: 'HR Manager' },
  { id: '12', email: 'victor.clark@gamedev.io', name: 'Victor Clark', company: 'GameDev Studio', status: 'Active', customField: 'Game Designer' },
];

const demoLogs: SendLog[] = [
  { id: '1', email: 'alex.wilson@cloudserv.com', name: 'Alex Wilson', company: 'CloudServ', template: 'Conference Invitation', status: 'sent', sentAt: '2025-01-15 14:30:05' },
  { id: '2', email: 'james.taylor@fintech.com', name: 'James Taylor', company: 'FinTech Solutions', template: 'Conference Invitation', status: 'error', errorMessage: 'Mailbox not found', sentAt: '2025-01-15 14:30:12' },
  { id: '3', email: 'julia.moore@healthcare.com', name: 'Julia Moore', company: 'HealthCare Corp', template: 'Webinar Reminder', status: 'error', errorMessage: 'Address bounced', sentAt: '2025-01-14 10:15:30' },
];

const demoCampaigns: CampaignSummary[] = [
  { id: '1', date: '2025-01-15', template: 'Conference Invitation', sent: 8, errors: 1, total: 9 },
  { id: '2', date: '2025-01-14', template: 'Webinar Reminder', sent: 5, errors: 1, total: 6 },
  { id: '3', date: '2025-01-10', template: 'Conference Invitation', sent: 12, errors: 0, total: 12 },
];

export function useAppStore() {
  const [contacts, setContacts] = useState<Contact[]>(demoContacts);
  const [logs, setLogs] = useState<SendLog[]>(demoLogs);
  const [campaigns, setCampaigns] = useState<CampaignSummary[]>(demoCampaigns);
  const [templates, setTemplates] = useState<EmailTemplate[]>([
    {
      id: 'invitation',
      name: 'Conference Invitation',
      subject: 'You\'re Invited, {{name}} — Join TechConf 2025!',
      type: 'invitation',
      createdAt: '2025-01-01',
      htmlContent: `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#f0f4f8;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f0f4f8;padding:40px 0;">
<tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
<!-- Header -->
<tr><td style="background:linear-gradient(135deg,#4f46e5 0%,#7c3aed 100%);padding:48px 40px;text-align:center;">
<h1 style="color:#ffffff;font-size:28px;margin:0 0 8px;">🎉 You're Invited to TechConf 2025</h1>
<p style="color:#c7d2fe;font-size:16px;margin:0;">The Biggest Tech Conference of the Year</p>
</td></tr>
<!-- Body -->
<tr><td style="padding:40px;">
<p style="color:#334155;font-size:18px;margin:0 0 20px;">Hello, <strong style="color:#4f46e5;">{{name}}</strong>!</p>
<p style="color:#475569;font-size:15px;line-height:1.7;margin:0 0 20px;">We are thrilled to invite you and the team at <strong>{{company}}</strong> to the annual <em>TechConf 2025</em> conference, taking place on March 15, 2025 in San Francisco.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f8fafc;border-radius:12px;margin:24px 0;">
<tr><td style="padding:24px;">
<p style="margin:0 0 8px;color:#64748b;font-size:13px;text-transform:uppercase;letter-spacing:1px;">Event Details</p>
<p style="margin:4px 0;color:#334155;font-size:14px;">📅 <strong>Date:</strong> March 15, 2025</p>
<p style="margin:4px 0;color:#334155;font-size:14px;">📍 <strong>Venue:</strong> San Francisco, Moscone Center</p>
<p style="margin:4px 0;color:#334155;font-size:14px;">⏰ <strong>Time:</strong> 10:00 AM — 6:00 PM PST</p>
<p style="margin:4px 0;color:#334155;font-size:14px;">👤 <strong>Your Role:</strong> {{custom_field}}</p>
</td></tr></table>
<p style="color:#475569;font-size:15px;line-height:1.7;margin:0 0 24px;">50+ world-class speakers, 20 hands-on workshops, and unique networking opportunities with industry leaders.</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto;">
<tr><td style="background:linear-gradient(135deg,#4f46e5,#7c3aed);border-radius:12px;padding:16px 40px;text-align:center;">
<a href="#" style="color:#ffffff;text-decoration:none;font-size:16px;font-weight:600;">Confirm Attendance →</a>
</td></tr></table>
</td></tr>
<!-- Footer -->
<tr><td style="background-color:#f8fafc;padding:24px 40px;text-align:center;border-top:1px solid #e2e8f0;">
<p style="color:#94a3b8;font-size:12px;margin:0;">© 2025 TechConf. You received this email because you are a registered participant.</p>
<p style="color:#94a3b8;font-size:12px;margin:4px 0 0;"><a href="#" style="color:#4f46e5;">Unsubscribe</a></p>
</td></tr>
</table>
</td></tr></table>
</body></html>`,
    },
    {
      id: 'reminder',
      name: 'Webinar Reminder',
      subject: 'Reminder: {{name}}, Your Webinar Starts in 24 Hours!',
      type: 'reminder',
      createdAt: '2025-01-05',
      htmlContent: `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#fef9f0;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#fef9f0;padding:40px 0;">
<tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
<!-- Header -->
<tr><td style="background:linear-gradient(135deg,#ea580c 0%,#f59e0b 100%);padding:48px 40px;text-align:center;">
<h1 style="color:#ffffff;font-size:28px;margin:0 0 8px;">⏰ Reminder: Webinar Tomorrow!</h1>
<p style="color:#fed7aa;font-size:16px;margin:0;">Less than 24 hours remaining — don't miss it</p>
</td></tr>
<!-- Body -->
<tr><td style="padding:40px;">
<p style="color:#334155;font-size:18px;margin:0 0 20px;">Hi, <strong style="color:#ea580c;">{{name}}</strong>!</p>
<p style="color:#475569;font-size:15px;line-height:1.7;margin:0 0 20px;">This is a friendly reminder that the webinar <em>"AI Trends in 2025"</em> for <strong>{{company}}</strong> begins <strong>tomorrow</strong>!</p>
<!-- Countdown -->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;">
<tr>
<td width="25%" style="text-align:center;padding:16px;background:#fff7ed;border-radius:12px 0 0 12px;border-right:1px solid #fed7aa;">
<p style="margin:0;font-size:32px;font-weight:700;color:#ea580c;">00</p><p style="margin:4px 0 0;font-size:11px;color:#9a3412;text-transform:uppercase;">days</p></td>
<td width="25%" style="text-align:center;padding:16px;background:#fff7ed;border-right:1px solid #fed7aa;">
<p style="margin:0;font-size:32px;font-weight:700;color:#ea580c;">23</p><p style="margin:4px 0 0;font-size:11px;color:#9a3412;text-transform:uppercase;">hours</p></td>
<td width="25%" style="text-align:center;padding:16px;background:#fff7ed;border-right:1px solid #fed7aa;">
<p style="margin:0;font-size:32px;font-weight:700;color:#ea580c;">45</p><p style="margin:4px 0 0;font-size:11px;color:#9a3412;text-transform:uppercase;">minutes</p></td>
<td width="25%" style="text-align:center;padding:16px;background:#fff7ed;border-radius:0 12px 12px 0;">
<p style="margin:0;font-size:32px;font-weight:700;color:#ea580c;">00</p><p style="margin:4px 0 0;font-size:11px;color:#9a3412;text-transform:uppercase;">seconds</p></td>
</tr></table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f8fafc;border-radius:12px;margin:24px 0;">
<tr><td style="padding:24px;">
<p style="margin:0 0 8px;color:#64748b;font-size:13px;text-transform:uppercase;letter-spacing:1px;">Webinar Details</p>
<p style="margin:4px 0;color:#334155;font-size:14px;">📅 <strong>Date:</strong> January 20, 2025</p>
<p style="margin:4px 0;color:#334155;font-size:14px;">⏰ <strong>Time:</strong> 3:00 PM EST</p>
<p style="margin:4px 0;color:#334155;font-size:14px;">💻 <strong>Format:</strong> Online (Zoom)</p>
<p style="margin:4px 0;color:#334155;font-size:14px;">👤 <strong>Your Status:</strong> {{custom_field}}</p>
</td></tr></table>
<p style="color:#475569;font-size:15px;line-height:1.7;margin:0 0 8px;">📋 <strong>What to prepare:</strong></p>
<ul style="color:#475569;font-size:14px;line-height:2;margin:0 0 24px;padding-left:20px;">
<li>Stable internet connection</li>
<li>Zoom installed (or join via browser)</li>
<li>Questions for the speaker (Q&amp;A session at the end)</li>
</ul>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto;">
<tr><td style="background:linear-gradient(135deg,#ea580c,#f59e0b);border-radius:12px;padding:16px 40px;text-align:center;">
<a href="#" style="color:#ffffff;text-decoration:none;font-size:16px;font-weight:600;">Join Webinar →</a>
</td></tr></table>
</td></tr>
<!-- Footer -->
<tr><td style="background-color:#fffbf5;padding:24px 40px;text-align:center;border-top:1px solid #fed7aa;">
<p style="color:#9a3412;font-size:12px;margin:0;">© 2025 AI Academy. You registered for this webinar.</p>
<p style="color:#9a3412;font-size:12px;margin:4px 0 0;"><a href="#" style="color:#ea580c;">Cancel Registration</a></p>
</td></tr>
</table>
</td></tr></table>
</body></html>`,
    },
  ]);

  const addLog = useCallback((log: SendLog) => {
    setLogs(prev => [log, ...prev]);
  }, []);

  const updateContactStatus = useCallback((id: string, status: Contact['status']) => {
    setContacts(prev => prev.map(c => c.id === id ? { ...c, status, lastSent: status === 'Sent' ? new Date().toISOString().slice(0, 16).replace('T', ' ') : c.lastSent } : c));
  }, []);

  const addContact = useCallback((contact: Omit<Contact, 'id'>) => {
    const id = Date.now().toString() + Math.random().toString(36).slice(2, 7);
    setContacts(prev => [...prev, { ...contact, id }]);
  }, []);

  const updateContact = useCallback((id: string, data: Partial<Contact>) => {
    setContacts(prev => prev.map(c => c.id === id ? { ...c, ...data } : c));
  }, []);

  const deleteContacts = useCallback((ids: string[]) => {
    setContacts(prev => prev.filter(c => !ids.includes(c.id)));
  }, []);

  const importContacts = useCallback((newContacts: Omit<Contact, 'id'>[]) => {
    const withIds = newContacts.map(c => ({
      ...c,
      id: Date.now().toString() + Math.random().toString(36).slice(2, 7),
    }));
    setContacts(prev => [...prev, ...withIds]);
  }, []);

  const addCampaign = useCallback((campaign: CampaignSummary) => {
    setCampaigns(prev => [campaign, ...prev]);
  }, []);

  const updateTemplate = useCallback((id: string, data: Partial<EmailTemplate>) => {
    setTemplates(prev => prev.map(t => t.id === id ? { ...t, ...data } : t));
  }, []);

  const addTemplate = useCallback((template: Omit<EmailTemplate, 'id' | 'createdAt'>) => {
    const id = 'tpl_' + Date.now().toString();
    setTemplates(prev => [...prev, { ...template, id, createdAt: new Date().toISOString().slice(0, 10) }]);
  }, []);

  const deleteTemplate = useCallback((id: string) => {
    setTemplates(prev => prev.filter(t => t.id !== id));
  }, []);

  const stats = {
    totalContacts: contacts.length,
    activeContacts: contacts.filter(c => c.status === 'Active').length,
    totalSent: logs.filter(l => l.status === 'sent').length,
    totalErrors: logs.filter(l => l.status === 'error').length,
    successRate: logs.length > 0 ? Math.round((logs.filter(l => l.status === 'sent').length / logs.length) * 100) : 0,
    recentCampaigns: campaigns,
  };

  return {
    contacts,
    logs,
    campaigns,
    templates,
    stats,
    addLog,
    updateContactStatus,
    addContact,
    updateContact,
    deleteContacts,
    importContacts,
    addCampaign,
    updateTemplate,
    addTemplate,
    deleteTemplate,
  };
}
