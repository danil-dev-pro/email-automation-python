export interface Contact {
  id: string;
  email: string;
  name: string;
  company: string;
  status: 'Active' | 'Inactive' | 'Sent' | 'Error' | 'Bounced';
  customField?: string;
  lastSent?: string;
  row?: number;
}

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  htmlContent: string;
  type: 'invitation' | 'reminder';
  createdAt: string;
}

export interface SendLog {
  id: string;
  email: string;
  name: string;
  company: string;
  template: string;
  status: 'sent' | 'error' | 'skipped';
  errorMessage?: string;
  sentAt: string;
}

export interface CampaignConfig {
  templateId: string;
  filterStatus: string;
  delayMin: number;
  delayMax: number;
  maxEmails: number;
  subject: string;
  senderName: string;
  attachments: string[];
}

export interface DashboardStats {
  totalContacts: number;
  activeContacts: number;
  totalSent: number;
  totalErrors: number;
  successRate: number;
  recentCampaigns: CampaignSummary[];
}

export interface CampaignSummary {
  id: string;
  date: string;
  template: string;
  sent: number;
  errors: number;
  total: number;
}

export type PageType = 'dashboard' | 'contacts' | 'templates' | 'campaign' | 'logs' | 'settings' | 'readme';
