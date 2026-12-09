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
import SaveIcon from "@mui/icons-material/Save";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import CurrencyExchangeOutlinedIcon from "@mui/icons-material/CurrencyExchangeOutlined";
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
  "{{PROJECT_NAME}}",
  "{{PROJECT_CODE}}",
  "{{PROJECT_BUDGET}}",
  "{{CUSTOMER_COMPANY}}",
  "{{CUSTOMER_NAME}}",
  "{{CUSTOMER_COUNTRY}}",
  "{{INVOICE_NUMBER}}",
  "{{CURRENCY}}",
  "{{TOTAL_AMOUNT}}",
  "{{PAID_AMOUNT}}",
  "{{PENDING_AMOUNT}}",
  "{{EXCHANGE_RATE}}",
  "{{INR_TOTAL_AMOUNT}}",
  "{{ISSUE_DATE}}",
  "{{DUE_DATE}}",
];

const MANAGED_CURRENCIES = ["USD", "EUR", "GBP", "AED", "AUD", "CAD", "SGD"];

export function InvoiceTemplateAndFxManager() {
  const [template, setTemplate] = useState<InvoiceTemplateConfig>({
    companyName: "Webliix",
    titleText: "INVOICE #{{INVOICE_NUMBER}}",
  });
  const [fxConfig, setFxConfig] = useState<ExchangeRateConfig>({
    baseReportingCurrency: "INR",
    autoFetchEnabled: true,
    ratesToInr: { USD: 85, EUR: 92, GBP: 108, AED: 23.1, AUD: 56, CAD: 62, SGD: 64 },
  });

  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [customers, setCustomers] = useState<CustomerResponse[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<number | "">("");

  const [loading, setLoading] = useState(true);
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [savingFx, setSavingFx] = useState(false);
  const [activeVariableTarget, setActiveVariableTarget] = useState<
    "headerNote" | "paymentInstructions" | "termsAndConditions" | "footerText"
  >("paymentInstructions");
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
        if (tplRes.status === "fulfilled" && tplRes.value) setTemplate(tplRes.value);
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
      [activeVariableTarget]: `${prev[activeVariableTarget] || ""}${prev[activeVariableTarget] ? " " : ""}${token}`,
    }));
  };

  const handleSaveTemplate = async () => {
    setSavingTemplate(true);
    setStatusMessage(null);
    try {
      const updated = await invoiceApi.updateTemplate(template);
      setTemplate(updated);
      setStatusMessage({ type: "success", text: "Invoice document template saved. All CRM and Client Portal invoices now use this layout." });
    } catch (err: any) {
      setStatusMessage({ type: "error", text: err?.response?.data?.message || "Failed to save invoice template." });
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleResetTemplate = async () => {
    setSavingTemplate(true);
    setStatusMessage(null);
    try {
      const reset = await invoiceApi.resetTemplate();
      setTemplate(reset);
      setStatusMessage({ type: "success", text: "Invoice template restored to defaults." });
    } catch (err: any) {
      setStatusMessage({ type: "error", text: err?.response?.data?.message || "Failed to reset template." });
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
          <CardContent sx={{ p: { xs: 2.5, sm: 3.5 }, display: "flex", flexDirection: "column", gap: 2.5 }}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                <ReceiptLongOutlinedIcon color="primary" />
                <Typography variant="h6" fontWeight={700}>
                  Official Invoice Template Settings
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
              Customize company header, billing notes, legal terms, and footer used across all CRM and Client Portal invoices. Variables auto-fill from the selected project.
            </Typography>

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
                label="Header Accent Color"
                type="color"
                size="small"
                value={template.accentColor || "#0f172a"}
                onChange={(e) => setTemplate((p) => ({ ...p, accentColor: e.target.value }))}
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

            <Divider />

            <Box>
              <Typography variant="caption" fontWeight={700} color="text.secondary" display="block" gutterBottom>
                CLICK A VARIABLE TO INSERT INTO FOCUSED FIELD ({activeVariableTarget})
              </Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                {TEMPLATE_VARIABLES.map((token) => (
                  <Chip
                    key={token}
                    label={token}
                    size="small"
                    variant="outlined"
                    onClick={() => handleInsertVariable(token)}
                    sx={{ fontFamily: "monospace", fontSize: "0.72rem", cursor: "pointer" }}
                  />
                ))}
              </Box>
            </Box>

            <TextField
              label="Document Title Format"
              size="small"
              fullWidth
              value={template.titleText || ""}
              onChange={(e) => setTemplate((p) => ({ ...p, titleText: e.target.value }))}
            />

            <TextField
              label="Header Summary / Project Variable Line"
              size="small"
              fullWidth
              value={template.headerNote || ""}
              onFocus={() => setActiveVariableTarget("headerNote")}
              onChange={(e) => setTemplate((p) => ({ ...p, headerNote: e.target.value }))}
            />

            <TextField
              label="Payment Instructions (supports project variables)"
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
              label="Invoice Footer Text"
              size="small"
              fullWidth
              value={template.footerText || ""}
              onFocus={() => setActiveVariableTarget("footerText")}
              onChange={(e) => setTemplate((p) => ({ ...p, footerText: e.target.value }))}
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
                  Live Project Auto-Fill Preview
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

            <Box sx={{ border: "1px solid #cbd5e1", borderRadius: 1.5, p: 2, bgcolor: "#ffffff" }}>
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
