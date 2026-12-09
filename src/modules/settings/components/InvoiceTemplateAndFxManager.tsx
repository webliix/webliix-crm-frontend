import { useEffect, useMemo, useState } from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Switch from "@mui/material/Switch";
import FormControlLabel from "@mui/material/FormControlLabel";
import Chip from "@mui/material/Chip";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import Divider from "@mui/material/Divider";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import SaveIcon from "@mui/icons-material/Save";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import CurrencyExchangeOutlinedIcon from "@mui/icons-material/CurrencyExchangeOutlined";
import CodeIcon from "@mui/icons-material/Code";
import PaletteOutlinedIcon from "@mui/icons-material/PaletteOutlined";
import TextFieldsOutlinedIcon from "@mui/icons-material/TextFieldsOutlined";
import {
  invoiceApi,
  type ExchangeRateConfig,
  type InvoiceItem,
  type InvoiceTemplateConfig,
} from "@/modules/invoices/api/invoiceApi";
import { projectApi, type ProjectItem } from "@/modules/projects/api/projectApi";
import { customerService } from "@/modules/customers/services/customer.service";
import type { CustomerResponse } from "@/modules/customers/types/customer.types";
import { OfficialInvoiceDocument } from "@/modules/invoices/components/OfficialInvoiceDocument";
import { tokens } from "@/theme/tokens";

const TEMPLATE_VARIABLES = [
  "{{COMPANY_NAME}}",
  "{{COMPANY_TAGLINE}}",
  "{{COMPANY_LOGO_URL}}",
  "{{COMPANY_EMAIL}}",
  "{{COMPANY_PHONE}}",
  "{{COMPANY_ADDRESS}}",
  "{{TAX_LABEL}}",
  "{{TAX_NUMBER}}",
  "{{ACCENT_COLOR}}",
  "{{INVOICE_NUMBER}}",
  "{{INVOICE_STATUS}}",
  "{{STATUS_BADGE_HTML}}",
  "{{PROJECT_NAME}}",
  "{{PROJECT_CODE}}",
  "{{PROJECT_BUDGET}}",
  "{{CUSTOMER_COMPANY}}",
  "{{CUSTOMER_NAME}}",
  "{{CUSTOMER_COUNTRY}}",
  "{{CUSTOMER_ID}}",
  "{{CURRENCY}}",
  "{{CURRENCY_SYMBOL}}",
  "{{ITEMS_ROWS_HTML}}",
  "{{SUBTOTAL_AMOUNT}}",
  "{{TAX_AMOUNT}}",
  "{{DISCOUNT_AMOUNT}}",
  "{{TOTAL_AMOUNT}}",
  "{{PAID_AMOUNT}}",
  "{{PENDING_AMOUNT}}",
  "{{EXCHANGE_RATE}}",
  "{{INR_TOTAL_AMOUNT}}",
  "{{FX_NOTE_HTML}}",
  "{{ISSUE_DATE}}",
  "{{DUE_DATE}}",
  "{{PAYMENT_INSTRUCTIONS}}",
  "{{TERMS_AND_CONDITIONS}}",
  "{{THANK_YOU_MESSAGE}}",
  "{{SIGNATORY_NAME}}",
  "{{FOOTER_TEXT}}",
];

const MANAGED_CURRENCIES = ["USD", "EUR", "GBP", "AED", "AUD", "CAD", "SGD"];

const STARTER_HTML_TEMPLATE = `<div class="inv-doc">
  <header class="inv-header">
    <div class="inv-brand">
      <img class="inv-logo" src="{{COMPANY_LOGO_URL}}" alt="{{COMPANY_NAME}}" />
      <div>
        <h2 class="inv-company">{{COMPANY_NAME}}</h2>
        <p class="inv-tagline">{{COMPANY_TAGLINE}}</p>
        <p class="inv-meta-line">{{TAX_LABEL}}: {{TAX_NUMBER}}</p>
      </div>
    </div>
    <div class="inv-doc-meta">
      <div class="inv-doc-number">INVOICE #{{INVOICE_NUMBER}}</div>
      <div>Date: {{ISSUE_DATE}}</div>
      <div>Due: {{DUE_DATE}}</div>
      <div>Currency: <strong>{{CURRENCY}}</strong></div>
      <div class="inv-status">{{STATUS_BADGE_HTML}}</div>
    </div>
  </header>

  <section class="inv-grid">
    <div class="inv-box">
      <h4>{{BILL_TO_LABEL}}</h4>
      <p><strong>{{CUSTOMER_COMPANY}}</strong></p>
      <p>Attn: {{CUSTOMER_NAME}}</p>
      <p>{{CUSTOMER_COUNTRY}}</p>
      <p>Client ID: #{{CUSTOMER_ID}}</p>
    </div>
    <div class="inv-box">
      <h4>{{SHIP_TO_LABEL}}</h4>
      <p><strong>Project:</strong> {{PROJECT_NAME}}</p>
      <p><strong>Code:</strong> {{PROJECT_CODE}}</p>
      <p><strong>Delivery:</strong> {{DELIVERY_METHOD}}</p>
      <p><strong>Terms:</strong> {{PAYMENT_TERMS}}</p>
    </div>
  </section>

  <table class="inv-table">
    <thead>
      <tr>
        <th>Qty</th>
        <th>#</th>
        <th>Description</th>
        <th class="text-right">Unit Price</th>
        <th class="text-right">Total</th>
      </tr>
    </thead>
    <tbody>
      {{ITEMS_ROWS_HTML}}
    </tbody>
  </table>

  <section class="inv-bottom">
    <div class="inv-notes-col">
      <div class="inv-note-card">
        <h5>Payment Instructions</h5>
        <p>{{PAYMENT_INSTRUCTIONS}}</p>
      </div>
      {{FX_NOTE_HTML}}
    </div>
    <div class="inv-totals-card">
      <div class="inv-total-row"><span>Subtotal</span><span>{{SUBTOTAL_AMOUNT}}</span></div>
      <div class="inv-total-row"><span>Tax</span><span>{{TAX_AMOUNT}}</span></div>
      <div class="inv-total-row"><span>Discount</span><span>{{DISCOUNT_AMOUNT}}</span></div>
      <div class="inv-total-row"><span>Paid</span><span class="inv-paid">{{PAID_AMOUNT}}</span></div>
      <div class="inv-balance-banner">Balance Due: {{PENDING_AMOUNT}}</div>
      <div class="inv-grand-total"><span>Total ({{CURRENCY}})</span><span>{{TOTAL_AMOUNT}}</span></div>
    </div>
  </section>

  <footer class="inv-footer">
    <p class="inv-thankyou">{{THANK_YOU_MESSAGE}}</p>
    <p class="inv-terms">{{TERMS_AND_CONDITIONS}}</p>
    <p class="inv-signatory">{{SIGNATORY_NAME}}</p>
    <div class="inv-footer-bar">{{FOOTER_TEXT}}</div>
  </footer>
</div>`;

const STARTER_CSS_TEMPLATE = `.inv-doc {
  font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  color: #0f172a;
  background: #ffffff;
  padding: 24px;
  line-height: 1.5;
}
.inv-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  border-bottom: 2px solid {{ACCENT_COLOR}};
  padding-bottom: 16px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}
.inv-brand { display: flex; align-items: center; gap: 12px; }
.inv-logo { height: 44px; max-width: 160px; object-fit: contain; }
.inv-company { margin: 0; font-size: 18px; font-weight: 800; color: {{ACCENT_COLOR}}; }
.inv-tagline, .inv-meta-line { margin: 2px 0 0; font-size: 12px; color: #64748b; }
.inv-doc-meta { text-align: right; font-size: 12px; color: #334155; }
.inv-doc-number { font-size: 18px; font-weight: 800; color: {{ACCENT_COLOR}}; margin-bottom: 4px; }
.inv-status { margin-top: 6px; }
.inv-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}
.inv-box {
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  padding: 14px;
  font-size: 13px;
}
.inv-box h4 {
  margin: 0 0 8px;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: {{ACCENT_COLOR}};
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 4px;
}
.inv-box p { margin: 3px 0; }
.inv-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 20px;
  font-size: 13px;
  border: 1px solid #cbd5e1;
}
.inv-table th {
  background: {{ACCENT_COLOR}};
  color: #ffffff;
  text-align: left;
  padding: 10px 12px;
  font-weight: 700;
}
.inv-table td {
  padding: 10px 12px;
  border-top: 1px solid #e2e8f0;
}
.inv-table tr:nth-child(even) td { background: #f8fafc; }
.text-right { text-align: right !important; }
.inv-bottom {
  display: grid;
  grid-template-columns: 1.2fr 0.9fr;
  gap: 20px;
  align-items: start;
  margin-bottom: 24px;
}
@media (max-width: 640px) {
  .inv-bottom { grid-template-columns: 1fr; }
  .inv-doc-meta { text-align: left; }
}
.inv-note-card {
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  padding: 12px 14px;
  font-size: 12.5px;
  color: #334155;
}
.inv-note-card h5 { margin: 0 0 6px; font-size: 11px; text-transform: uppercase; color: {{ACCENT_COLOR}}; }
.inv-note-card p { margin: 0; white-space: pre-wrap; }
.inv-totals-card {
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  padding: 14px 16px;
  font-size: 13px;
}
.inv-total-row {
  display: flex;
  justify-content: space-between;
  padding: 4px 0;
  color: #475569;
}
.inv-paid { color: #15803d; font-weight: 700; }
.inv-balance-banner {
  margin: 10px 0;
  padding: 8px 10px;
  background: #fef3c7;
  border: 1px solid #f59e0b;
  border-radius: 5px;
  text-align: center;
  font-weight: 800;
  color: #92400e;
  font-size: 12.5px;
}
.inv-grand-total {
  display: flex;
  justify-content: space-between;
  border-top: 2px solid #cbd5e1;
  padding-top: 10px;
  margin-top: 6px;
  font-size: 16px;
  font-weight: 900;
  color: {{ACCENT_COLOR}};
}
.inv-footer {
  border-top: 1px dashed #cbd5e1;
  padding-top: 14px;
  font-size: 12px;
  color: #475569;
}
.inv-thankyou { font-weight: 700; font-style: italic; font-size: 14px; color: #0f172a; margin: 0 0 6px; }
.inv-terms { white-space: pre-wrap; margin: 0 0 8px; }
.inv-signatory { font-weight: 600; margin: 0 0 12px; }
.inv-footer-bar {
  border-top: 2px solid {{ACCENT_COLOR}};
  padding-top: 10px;
  text-align: center;
  font-weight: 700;
  font-size: 11px;
  color: #334155;
}`;

type VariableTarget =
  | "titleText"
  | "headerNote"
  | "paymentInstructions"
  | "termsAndConditions"
  | "footerText"
  | "thankYouMessage"
  | "customHtmlBody"
  | "customCss";

export function InvoiceTemplateAndFxManager() {
  const [template, setTemplate] = useState<InvoiceTemplateConfig>({
    companyName: "Webliix Hub",
    titleText: "INVOICE #{{INVOICE_NUMBER}}",
    customHtmlBody: STARTER_HTML_TEMPLATE,
    customCss: STARTER_CSS_TEMPLATE,
    useCustomHtml: false,
  });
  const [fxConfig, setFxConfig] = useState<ExchangeRateConfig>({
    baseReportingCurrency: "INR",
    autoFetchEnabled: true,
    ratesToInr: { USD: 85, EUR: 92, GBP: 108, AED: 23.1, AUD: 56, CAD: 62, SGD: 64 },
  });

  const [editorTab, setEditorTab] = useState<number>(0);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [customers, setCustomers] = useState<CustomerResponse[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<number | "">("");

  const [loading, setLoading] = useState(true);
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [savingFx, setSavingFx] = useState(false);
  const [activeVariableTarget, setActiveVariableTarget] = useState<VariableTarget>("paymentInstructions");
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    Promise.allSettled([
      invoiceApi.getTemplate(),
      invoiceApi.getExchangeRates(),
      projectApi.getProjects(0, 50),
      customerService.getAllCustomers(),
    ])
      .then(([tplRes, fxRes, projRes, custRes]) => {
        if (!mounted) return;
        if (tplRes.status === "fulfilled" && tplRes.value) {
          setTemplate({
            customHtmlBody: STARTER_HTML_TEMPLATE,
            customCss: STARTER_CSS_TEMPLATE,
            ...tplRes.value,
          });
        }
        if (fxRes.status === "fulfilled" && fxRes.value) setFxConfig(fxRes.value);
        if (projRes.status === "fulfilled" && projRes.value?.content) {
          setProjects(projRes.value.content);
          if (projRes.value.content.length > 0) {
            setSelectedProjectId(projRes.value.content[0].id);
          }
        }
        if (custRes.status === "fulfilled" && Array.isArray(custRes.value)) {
          setCustomers(custRes.value);
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === Number(selectedProjectId)) || null,
    [projects, selectedProjectId]
  );

  const selectedCustomer = useMemo(() => {
    if (!selectedProject) return customers[0] || null;
    const cId = selectedProject.customerId || selectedProject.customer?.id;
    return customers.find((c) => c.id === cId) || null;
  }, [customers, selectedProject]);

  const previewInvoice: InvoiceItem = useMemo(() => {
    const resolvedCurrency = (
      selectedProject?.currency ||
      selectedCustomer?.preferredCurrency ||
      (selectedCustomer?.country && selectedCustomer.country.trim().toLowerCase() !== "india" ? "USD" : "INR")
    ).toUpperCase();
    const rate = resolvedCurrency === "INR" ? 1 : Number(fxConfig.ratesToInr?.[resolvedCurrency] || 85);
    const totalAmount = Number(selectedProject?.budget || 1500);
    return {
      id: selectedProject?.id || 101,
      invoiceNumber: `INV-${selectedProject?.projectCode || "2026-001"}`,
      customerId: selectedCustomer?.id || 1,
      customerCompanyName: selectedCustomer?.companyName || selectedProject?.customerCompanyName || "Acme Enterprises",
      customerName: selectedCustomer?.contactPerson || selectedProject?.customerName || "Project Lead",
      customerCountry: selectedCustomer?.country || (resolvedCurrency === "USD" ? "United States" : "India"),
      projectId: selectedProject?.id,
      projectName: selectedProject?.projectName || "Sample Webliix Platform Build",
      projectCode: selectedProject?.projectCode || "WBX-101",
      currency: resolvedCurrency,
      projectCurrency: resolvedCurrency,
      exchangeRateToInr: rate,
      inrTotalAmount: Math.round(totalAmount * rate * 100) / 100,
      exchangeRateDate: new Date().toISOString().split("T")[0],
      totalAmount,
      subtotal: totalAmount,
      paidAmount: Math.round(totalAmount * 0.4 * 100) / 100,
      pendingAmount: Math.round(totalAmount * 0.6 * 100) / 100,
      discountAmount: 0,
      taxAmount: 0,
      status: "PARTIALLY_PAID",
      issueDate: new Date().toISOString().split("T")[0],
      dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split("T")[0],
      items: [
        {
          itemName: `${selectedProject?.projectName || "Platform Engineering"} — Phase 1 Deliverables`,
          description: selectedProject?.description || "Architecture, implementation, and production deployment",
          quantity: 1,
          unitPrice: totalAmount,
          totalPrice: totalAmount,
        },
      ],
    };
  }, [selectedProject, selectedCustomer, fxConfig]);

  const handleInsertVariable = (token: string) => {
    setTemplate((prev) => ({
      ...prev,
      [activeVariableTarget]: `${prev[activeVariableTarget] || ""}${
        activeVariableTarget === "customHtmlBody" || activeVariableTarget === "customCss" ? "" : prev[activeVariableTarget] ? " " : ""
      }${token}`,
    }));
  };

  const handleLoadStarterHtmlCss = () => {
    setTemplate((prev) => ({
      ...prev,
      useCustomHtml: true,
      customHtmlBody: STARTER_HTML_TEMPLATE,
      customCss: STARTER_CSS_TEMPLATE,
    }));
    setActiveVariableTarget("customHtmlBody");
    setStatusMessage({ type: "success", text: "Starter HTML + CSS template loaded into the code editor. Customize freely and save!" });
  };

  const handleSaveTemplate = async () => {
    setSavingTemplate(true);
    setStatusMessage(null);
    try {
      const updated = await invoiceApi.updateTemplate(template);
      setTemplate(updated);
      setStatusMessage({
        type: "success",
        text: "Invoice document template saved. All CRM and Client Portal invoices now use this configuration.",
      });
    } catch (err: any) {
      setStatusMessage({ type: "error", text: err?.response?.data?.message || err?.message || "Failed to save invoice template." });
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleResetTemplate = async () => {
    setSavingTemplate(true);
    setStatusMessage(null);
    try {
      const reset = await invoiceApi.resetTemplate();
      setTemplate({
        customHtmlBody: STARTER_HTML_TEMPLATE,
        customCss: STARTER_CSS_TEMPLATE,
        ...reset,
      });
      setStatusMessage({ type: "success", text: "Invoice template restored to defaults." });
    } catch (err: any) {
      setStatusMessage({ type: "error", text: err?.response?.data?.message || err?.message || "Failed to reset template." });
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleSaveFxRates = async () => {
    setSavingFx(true);
    setStatusMessage(null);
    try {
      const updated = await invoiceApi.updateExchangeRates({
        autoFetchEnabled: fxConfig.autoFetchEnabled,
        ratesToInr: fxConfig.ratesToInr,
      });
      setFxConfig(updated);
      setStatusMessage({ type: "success", text: "Exchange rate settings saved. Consolidated INR reports will use these settings for new conversions." });
    } catch (err: any) {
      setStatusMessage({ type: "error", text: err?.response?.data?.message || "Failed to update exchange rates." });
    } finally {
      setSavingFx(false);
    }
  };

  const handleRefreshLiveFx = async () => {
    setSavingFx(true);
    setStatusMessage(null);
    try {
      const refreshed = await invoiceApi.refreshExchangeRates();
      setFxConfig(refreshed);
      setStatusMessage({ type: "success", text: "Live ECB market FX rates refreshed and synced." });
    } catch (err: any) {
      setStatusMessage({ type: "error", text: err?.response?.data?.message || "Failed to fetch live FX rates." });
    } finally {
      setSavingFx(false);
    }
  };

  if (loading) {
    return (
      <Card variant="outlined" sx={{ borderRadius: 2, p: 4, textAlign: "center" }}>
        <CircularProgress size={28} />
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Loading invoice template and currency exchange configuration...
        </Typography>
      </Card>
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {statusMessage && (
        <Alert severity={statusMessage.type} onClose={() => setStatusMessage(null)}>
          {statusMessage.text}
        </Alert>
      )}

      {/* Multi-Currency FX Rates Section */}
      <Card variant="outlined" sx={{ borderRadius: 2 }}>
        <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1 }}>
            <CurrencyExchangeOutlinedIcon color="primary" />
            <Typography variant="h6" fontWeight={700}>
              Multi-Currency &amp; INR Consolidation Exchange Rates
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            Individual client bills preserve their assigned currency (e.g. USD $, INR ₹). Consolidated CRM dashboards convert foreign bills to INR and permanently snapshot the rate on each transaction.
          </Typography>

          <Box sx={{ p: 2, mb: 2.5, borderRadius: 2, bgcolor: "#f8fafc", border: "1px solid #e2e8f0" }}>
            <FormControlLabel
              control={
                <Switch
                  checked={Boolean(fxConfig.autoFetchEnabled)}
                  onChange={(e) => setFxConfig((prev) => ({ ...prev, autoFetchEnabled: e.target.checked }))}
                />
              }
              label={
                <Box>
                  <Typography variant="body2" fontWeight={700}>
                    Auto-fetch daily market rates (ECB / Frankfurter API)
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    When enabled, new foreign-currency invoices fetch live conversion rates into INR and fall back to the manual CRM rates below if offline.
                  </Typography>
                </Box>
              }
            />
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(4, 1fr)", md: "repeat(7, 1fr)" }, gap: 1.5 }}>
            {MANAGED_CURRENCIES.map((cur) => (
              <TextField
                key={cur}
                label={`1 ${cur} -> INR`}
                type="number"
                size="small"
                inputProps={{ step: "0.01", min: "0.01" }}
                value={fxConfig.ratesToInr?.[cur] ?? ""}
                onChange={(e) =>
                  setFxConfig((prev) => ({
                    ...prev,
                    ratesToInr: {
                      ...prev.ratesToInr,
                      [cur]: Number(e.target.value),
                    },
                  }))
                }
                helperText={fxConfig.sources?.[cur] || "Manual"}
              />
            ))}
          </Box>

          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5, flexWrap: "wrap", mt: 2.5 }}>
            <Button
              variant="outlined"
              onClick={handleRefreshLiveFx}
              disabled={savingFx}
              startIcon={<RestartAltIcon />}
              sx={{ fontWeight: 700 }}
            >
              Refresh Live ECB Rates
            </Button>
            <Button
              variant="contained"
              onClick={handleSaveFxRates}
              disabled={savingFx}
              startIcon={savingFx ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
              sx={{ fontWeight: 700 }}
            >
              {savingFx ? "Saving Rates..." : "Save FX Configuration"}
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Invoice Document Template Editor & Project Auto-Fill Preview */}
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", xl: "1.1fr 1fr" }, gap: 3, alignItems: "start" }}>
        <Card variant="outlined" sx={{ borderRadius: 2 }}>
          <CardContent sx={{ p: { xs: 2.5, sm: 3.5 }, display: "flex", flexDirection: "column", gap: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                <ReceiptLongOutlinedIcon color="primary" />
                <Typography variant="h6" fontWeight={700}>
                  Official Invoice Template Studio
                </Typography>
              </Box>
              <Button
                size="small"
                color="inherit"
                startIcon={<RestartAltIcon />}
                onClick={handleResetTemplate}
                disabled={savingTemplate}
              >
                Reset Defaults
              </Button>
            </Box>

            <Typography variant="body2" color="text.secondary">
              Customize every label, color, branding field, or switch to full HTML + CSS layout with live auto-filled project &amp; multi-currency variables.
            </Typography>

            <Tabs
              value={editorTab}
              onChange={(_, v) => {
                setEditorTab(v);
                if (v === 2) {
                  setActiveVariableTarget("customHtmlBody");
                }
              }}
              variant="scrollable"
              scrollButtons="auto"
              sx={{ borderBottom: 1, borderColor: "divider", "& .MuiTab-root": { textTransform: "none", fontWeight: 700 } }}
            >
              <Tab icon={<PaletteOutlinedIcon sx={{ fontSize: 16 }} />} iconPosition="start" label="Branding & Toggles" />
              <Tab icon={<TextFieldsOutlinedIcon sx={{ fontSize: 16 }} />} iconPosition="start" label="Labels, Copy & Variables" />
              <Tab icon={<CodeIcon sx={{ fontSize: 16 }} />} iconPosition="start" label="HTML & CSS Editor" />
            </Tabs>

            {/* Sub-Tab 0: Branding & Visibility */}
            {editorTab === 0 && (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
                  <TextField
                    label="Company / Brand Name"
                    size="small"
                    value={template.companyName || ""}
                    onChange={(e) => setTemplate((p) => ({ ...p, companyName: e.target.value }))}
                  />
                  <TextField
                    label="Tagline / Subtitle"
                    size="small"
                    value={template.companyTagline || ""}
                    onChange={(e) => setTemplate((p) => ({ ...p, companyTagline: e.target.value }))}
                  />
                  <TextField
                    label="Company Logo URL"
                    size="small"
                    value={template.logoUrl || ""}
                    onChange={(e) => setTemplate((p) => ({ ...p, logoUrl: e.target.value }))}
                  />
                  <TextField
                    label="Header Accent Color"
                    type="color"
                    size="small"
                    value={template.accentColor || "#0f172a"}
                    onChange={(e) => setTemplate((p) => ({ ...p, accentColor: e.target.value }))}
                  />
                  <TextField
                    label="Billing Email"
                    size="small"
                    value={template.companyEmail || ""}
                    onChange={(e) => setTemplate((p) => ({ ...p, companyEmail: e.target.value }))}
                  />
                  <TextField
                    label="Support Phone"
                    size="small"
                    value={template.companyPhone || ""}
                    onChange={(e) => setTemplate((p) => ({ ...p, companyPhone: e.target.value }))}
                  />
                  <TextField
                    label="Website"
                    size="small"
                    value={template.companyWebsite || ""}
                    onChange={(e) => setTemplate((p) => ({ ...p, companyWebsite: e.target.value }))}
                  />
                  <TextField
                    label="Tax Label (e.g. GSTIN / Tax ID)"
                    size="small"
                    value={template.taxLabel || ""}
                    onChange={(e) => setTemplate((p) => ({ ...p, taxLabel: e.target.value }))}
                  />
                  <TextField
                    label="Tax Registration Number"
                    size="small"
                    value={template.taxRegistrationNumber || ""}
                    onChange={(e) => setTemplate((p) => ({ ...p, taxRegistrationNumber: e.target.value }))}
                  />
                </Box>

                <TextField
                  label="Registered Business Address"
                  size="small"
                  fullWidth
                  value={template.companyAddress || ""}
                  onChange={(e) => setTemplate((p) => ({ ...p, companyAddress: e.target.value }))}
                />

                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={template.showProjectDetails !== false}
                        onChange={(e) => setTemplate((p) => ({ ...p, showProjectDetails: e.target.checked }))}
                      />
                    }
                    label="Show Auto-Fetched Project Details"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={template.showExchangeRateNote !== false}
                        onChange={(e) => setTemplate((p) => ({ ...p, showExchangeRateNote: e.target.checked }))}
                      />
                    }
                    label="Show INR FX Snapshot Note"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={template.showCustomerAddress !== false}
                        onChange={(e) => setTemplate((p) => ({ ...p, showCustomerAddress: e.target.checked }))}
                      />
                    }
                    label="Show Customer Country / Address"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={template.showTaxRegistration !== false}
                        onChange={(e) => setTemplate((p) => ({ ...p, showTaxRegistration: e.target.checked }))}
                      />
                    }
                    label="Show Tax Registration Number"
                  />
                </Box>
              </Box>
            )}

            {/* Sub-Tab 1: Labels, Copy & Variables */}
            {editorTab === 1 && (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <Box>
                  <Typography variant="caption" fontWeight={700} color="text.secondary" display="block" gutterBottom>
                    CLICK A VARIABLE TO INSERT INTO FOCUSED FIELD ({activeVariableTarget})
                  </Typography>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.65 }}>
                    {TEMPLATE_VARIABLES.slice(0, 20).map((token) => (
                      <Chip
                        key={token}
                        label={token}
                        size="small"
                        variant="outlined"
                        onClick={() => handleInsertVariable(token)}
                        sx={{ fontFamily: "monospace", fontSize: "0.7rem", cursor: "pointer" }}
                      />
                    ))}
                  </Box>
                </Box>

                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
                  <TextField
                    label="Document Title Format"
                    size="small"
                    value={template.titleText || ""}
                    onFocus={() => setActiveVariableTarget("titleText")}
                    onChange={(e) => setTemplate((p) => ({ ...p, titleText: e.target.value }))}
                  />
                  <TextField
                    label="Bill To Box Heading"
                    size="small"
                    value={template.billToLabel || ""}
                    onChange={(e) => setTemplate((p) => ({ ...p, billToLabel: e.target.value }))}
                  />
                  <TextField
                    label="Project & Delivery Heading"
                    size="small"
                    value={template.shipToLabel || ""}
                    onChange={(e) => setTemplate((p) => ({ ...p, shipToLabel: e.target.value }))}
                  />
                  <TextField
                    label="Delivery Method Label"
                    size="small"
                    value={template.deliveryMethodText || ""}
                    onChange={(e) => setTemplate((p) => ({ ...p, deliveryMethodText: e.target.value }))}
                  />
                  <TextField
                    label="Payment Terms Text"
                    size="small"
                    value={template.paymentTermsText || ""}
                    onChange={(e) => setTemplate((p) => ({ ...p, paymentTermsText: e.target.value }))}
                  />
                  <TextField
                    label="Signatory Name / Title"
                    size="small"
                    value={template.signatoryName || ""}
                    onChange={(e) => setTemplate((p) => ({ ...p, signatoryName: e.target.value }))}
                  />
                </Box>

                <TextField
                  label="Header Summary / Project Variable Line"
                  size="small"
                  fullWidth
                  value={template.headerNote || ""}
                  onFocus={() => setActiveVariableTarget("headerNote")}
                  onChange={(e) => setTemplate((p) => ({ ...p, headerNote: e.target.value }))}
                />

                <TextField
                  label="Payment Instructions (supports variables)"
                  size="small"
                  fullWidth
                  multiline
                  rows={2}
                  value={template.paymentInstructions || ""}
                  onFocus={() => setActiveVariableTarget("paymentInstructions")}
                  onChange={(e) => setTemplate((p) => ({ ...p, paymentInstructions: e.target.value }))}
                />

                <TextField
                  label="Terms & Conditions"
                  size="small"
                  fullWidth
                  multiline
                  rows={2}
                  value={template.termsAndConditions || ""}
                  onFocus={() => setActiveVariableTarget("termsAndConditions")}
                  onChange={(e) => setTemplate((p) => ({ ...p, termsAndConditions: e.target.value }))}
                />

                <TextField
                  label="Thank You Message"
                  size="small"
                  fullWidth
                  value={template.thankYouMessage || ""}
                  onFocus={() => setActiveVariableTarget("thankYouMessage")}
                  onChange={(e) => setTemplate((p) => ({ ...p, thankYouMessage: e.target.value }))}
                />

                <TextField
                  label="Invoice Footer Text"
                  size="small"
                  fullWidth
                  value={template.footerText || ""}
                  onFocus={() => setActiveVariableTarget("footerText")}
                  onChange={(e) => setTemplate((p) => ({ ...p, footerText: e.target.value }))}
                />
              </Box>
            )}

            {/* Sub-Tab 2: Full HTML & CSS Code Editor */}
            {editorTab === 2 && (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 1.5,
                    bgcolor: "#f8fafc",
                    border: "1px solid #cbd5e1",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 1.5,
                  }}
                >
                  <FormControlLabel
                    control={
                      <Switch
                        checked={Boolean(template.useCustomHtml)}
                        onChange={(e) => setTemplate((p) => ({ ...p, useCustomHtml: e.target.checked }))}
                      />
                    }
                    label={
                      <Box>
                        <Typography variant="body2" fontWeight={700}>
                          Use Custom HTML &amp; CSS Invoice Layout
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Renders your custom HTML &amp; CSS across CRM previews, printable invoices &amp; Client Portal bills.
                        </Typography>
                      </Box>
                    }
                  />
                  <Button size="small" variant="outlined" onClick={handleLoadStarterHtmlCss}>
                    Load Starter HTML + CSS
                  </Button>
                </Box>

                <Box>
                  <Typography variant="caption" fontWeight={700} color="text.secondary" display="block" gutterBottom>
                    INSERT INVOICE VARIABLE INTO {activeVariableTarget === "customCss" ? "CSS" : "HTML"}
                  </Typography>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.6 }}>
                    {TEMPLATE_VARIABLES.map((token) => (
                      <Chip
                        key={token}
                        label={token}
                        size="small"
                        variant="outlined"
                        onClick={() => handleInsertVariable(token)}
                        sx={{ fontFamily: "monospace", fontSize: "0.68rem", cursor: "pointer" }}
                      />
                    ))}
                  </Box>
                </Box>

                <TextField
                  label="Custom Invoice HTML Body (supports all {{VARIABLES}} & {{ITEMS_ROWS_HTML}})"
                  value={template.customHtmlBody || ""}
                  onFocus={() => setActiveVariableTarget("customHtmlBody")}
                  onChange={(e) => setTemplate((p) => ({ ...p, customHtmlBody: e.target.value }))}
                  multiline
                  rows={12}
                  fullWidth
                  inputProps={{
                    style: {
                      fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
                      fontSize: "0.78rem",
                      lineHeight: 1.5,
                    },
                  }}
                />

                <TextField
                  label="Scoped Invoice CSS (automatically scoped to invoice document, supports {{ACCENT_COLOR}} & @media print)"
                  value={template.customCss || ""}
                  onFocus={() => setActiveVariableTarget("customCss")}
                  onChange={(e) => setTemplate((p) => ({ ...p, customCss: e.target.value }))}
                  multiline
                  rows={10}
                  fullWidth
                  inputProps={{
                    style: {
                      fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
                      fontSize: "0.78rem",
                      lineHeight: 1.5,
                    },
                  }}
                />
              </Box>
            )}

            <Divider sx={{ mt: 1 }} />

            <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
              <Button
                variant="contained"
                onClick={handleSaveTemplate}
                disabled={savingTemplate}
                startIcon={savingTemplate ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
                sx={{ fontWeight: 700, px: 3 }}
              >
                {savingTemplate ? "Saving Template..." : "Save Invoice Template"}
              </Button>
            </Box>
          </CardContent>
        </Card>

        {/* Live Project-Fetched Preview */}
        <Card variant="outlined" sx={{ borderRadius: 2, borderColor: tokens.colors.secondary[200] }}>
          <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2, flexWrap: "wrap", mb: 2 }}>
              <Box>
                <Typography variant="subtitle1" fontWeight={800}>
                  Live Project Auto-Fill Preview {template.useCustomHtml ? "(HTML + CSS Mode)" : "(Visual Mode)"}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Select any CRM project to auto-fetch its currency, customer &amp; deliverables into the bill template.
                </Typography>
              </Box>
              <TextField
                select
                size="small"
                label="Preview Project"
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value ? Number(e.target.value) : "")}
                sx={{ minWidth: 230 }}
              >
                {projects.length === 0 && <MenuItem value="">Sample Project Preview</MenuItem>}
                {projects.map((p) => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.projectName} ({p.currency || "INR"})
                  </MenuItem>
                ))}
              </TextField>
            </Box>

            <Box sx={{ border: "1px solid #cbd5e1", borderRadius: 1.5, p: 2, bgcolor: "#ffffff", overflowX: "auto" }}>
              <OfficialInvoiceDocument
                invoice={previewInvoice}
                template={template}
                project={selectedProject}
                customer={selectedCustomer}
              />
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
