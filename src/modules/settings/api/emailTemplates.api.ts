import { http } from "@/shared/services/http";

export type EmailCategory = "AUTOMATED" | "SUPPORT" | "MANUAL" | "NOTIFICATION";
export type EmailLayoutScope = "GLOBAL" | EmailCategory;

export interface GlobalEmailLayout {
  headerHtml: string;
  footerHtml: string;
}

export interface EmailLayoutsConfig {
  globalLayout: GlobalEmailLayout;
  categoryLayouts: Record<string, GlobalEmailLayout>;
}

export interface EmailTemplateItem {
  id: number;
  templateKey: string;
  category: EmailCategory;
  subject: string;
  htmlContent: string;
  plainTextContent?: string;
  isActive: boolean;
  description?: string;
  sampleVariables?: string;
  senderEmail?: string;
  senderName?: string;
  headerHtml?: string;
  footerHtml?: string;
  effectiveHeaderHtml?: string;
  effectiveFooterHtml?: string;
  version: number;
  updatedAt?: string;
}

export interface SaveEmailTemplatePayload {
  templateKey?: string;
  category: EmailCategory;
  subject: string;
  htmlContent: string;
  plainTextContent?: string;
  description?: string;
  sampleVariables?: string;
  senderEmail?: string;
  senderName?: string;
  headerHtml?: string | null;
  footerHtml?: string | null;
  isActive?: boolean;
}

export const EMAIL_CATEGORIES: { value: EmailCategory; label: string; description: string }[] = [
  {
    value: "AUTOMATED",
    label: "Automated",
    description: "Auth OTPs, customer/employee onboarding, invoices, payment receipts, quotations, projects & newsletter welcome",
  },
  {
    value: "SUPPORT",
    label: "Support",
    description: "Website inquiry acknowledgments, Veytable restaurant thank-you emails & helpdesk ticket alerts",
  },
  {
    value: "MANUAL",
    label: "Manual & Campaigns",
    description: "CRM direct emails to leads & clients, client announcements, and newsletter broadcasts",
  },
  {
    value: "NOTIFICATION",
    label: "Notifications",
    description: "Internal CRM lead alerts, HR payroll notifications, and workflow/system alerts",
  },
];

export const emailTemplatesApi = {
  async getAll(): Promise<EmailTemplateItem[]> {
    const res = await http.get("/api/v1/email-templates");
    return res.data?.data ?? [];
  },

  async create(payload: SaveEmailTemplatePayload): Promise<EmailTemplateItem> {
    const res = await http.post("/api/v1/email-templates", payload);
    return res.data?.data;
  },

  async update(id: number, payload: SaveEmailTemplatePayload): Promise<EmailTemplateItem> {
    const res = await http.put(`/api/v1/email-templates/${id}`, payload);
    return res.data?.data;
  },

  async toggle(id: number): Promise<EmailTemplateItem> {
    const res = await http.patch(`/api/v1/email-templates/${id}/toggle`);
    return res.data?.data;
  },

  async preview(id: number, htmlContent?: string, variables?: Record<string, string>): Promise<string> {
    const res = await http.post(`/api/v1/email-templates/${id}/preview`, {
      ...(htmlContent ? { htmlContent } : {}),
      ...(variables ? { variables } : {}),
    });
    return res.data?.data ?? "";
  },

  async testSend(id: number, payload: { recipientEmail: string; subject?: string; htmlContent?: string }) {
    const res = await http.post(`/api/v1/email-templates/${id}/test-send`, payload);
    return res.data;
  },

  async reset(id: number): Promise<EmailTemplateItem> {
    const res = await http.post(`/api/v1/email-templates/${id}/reset`);
    return res.data?.data;
  },

  async getLayouts(): Promise<EmailLayoutsConfig> {
    const res = await http.get("/api/v1/email-templates/layouts");
    return res.data?.data;
  },

  async saveLayout(scope: EmailLayoutScope, layout: GlobalEmailLayout): Promise<GlobalEmailLayout> {
    if (scope === "GLOBAL") {
      const res = await http.put("/api/v1/email-templates/global-layout", layout);
      return res.data?.data;
    }
    const res = await http.put(`/api/v1/email-templates/layouts/${scope}`, layout);
    return res.data?.data;
  },
};
