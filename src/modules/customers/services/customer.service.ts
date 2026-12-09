import { http } from "@/shared/services/http";
import type {
  CustomerResponse,
  CustomerStatisticsResponse,
  CreateCustomerRequest,
  CustomerContact,
  CustomerNote,
  CustomerProjectSummary,
  CustomerInvoiceSummary,
} from "../types/customer.types";

export const customerService = {
  async getAllCustomers(): Promise<CustomerResponse[]> {
    try {
      const res = await http.get("/api/v1/customers", { params: { size: 100 } });
      const raw = res.data;
      if (Array.isArray(raw)) return raw;
      if (Array.isArray(raw?.data)) return raw.data;
      if (Array.isArray(raw?.data?.content)) return raw.data.content;
      if (Array.isArray(raw?.content)) return raw.content;
      return [];
    } catch (err) {
      console.warn("Failed to fetch all customers:", err);
      return [];
    }
  },

  async getCustomer(id: number): Promise<CustomerResponse> {
    const res = await http.get(`/api/v1/customers/${id}`);
    return res.data?.data;
  },

  async createCustomer(payload: CreateCustomerRequest): Promise<CustomerResponse> {
    const res = await http.post("/api/v1/customers", payload);
    return res.data?.data;
  },

  async updateCustomer(id: number, payload: CreateCustomerRequest): Promise<CustomerResponse> {
    const res = await http.put(`/api/v1/customers/${id}`, payload);
    return res.data?.data;
  },

  async deleteCustomer(id: number): Promise<void> {
    await http.delete(`/api/v1/customers/${id}`);
  },

  async getStatistics(): Promise<CustomerStatisticsResponse> {
    const res = await http.get("/api/v1/customers/statistics");
    return res.data?.data;
  },

  async getProjects(customerId: number): Promise<CustomerProjectSummary[]> {
    const res = await http.get(`/api/v1/customers/${customerId}/projects`);
    return res.data?.data ?? [];
  },

  async getInvoices(customerId: number): Promise<CustomerInvoiceSummary[]> {
    const res = await http.get(`/api/v1/customers/${customerId}/invoices`);
    return res.data?.data ?? [];
  },

  async getContacts(customerId: number): Promise<CustomerContact[]> {
    const res = await http.get(`/api/v1/customers/${customerId}/contacts`);
    return res.data?.data ?? [];
  },

  async addContact(customerId: number, contact: CustomerContact): Promise<CustomerContact> {
    const res = await http.post(`/api/v1/customers/${customerId}/contacts`, contact);
    return res.data?.data;
  },

  async getNotes(customerId: number): Promise<CustomerNote[]> {
    const res = await http.get(`/api/v1/customers/${customerId}/notes`);
    return res.data?.data ?? [];
  },

  async addNote(customerId: number, note: CustomerNote): Promise<CustomerNote> {
    const res = await http.post(`/api/v1/customers/${customerId}/notes`, note);
    return res.data?.data;
  },

  async sendEmail(
    customerId: number,
    payload: {
      subject: string;
      message: string;
      recipientEmail?: string;
      templateKey?: string;
      ctaText?: string;
      ctaUrl?: string;
    }
  ): Promise<void> {
    await http.post(`/api/v1/customers/${customerId}/send-email`, payload);
  },

  async broadcastEmail(payload: {
    subject: string;
    message: string;
    templateKey?: string;
    ctaText?: string;
    ctaUrl?: string;
  }): Promise<number> {
    const res = await http.post(`/api/v1/customers/broadcast-email`, payload);
    return res.data?.data ?? 0;
  },
};
