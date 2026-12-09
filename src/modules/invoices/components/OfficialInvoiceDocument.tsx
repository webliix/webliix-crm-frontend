import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Divider from "@mui/material/Divider";
import type { InvoiceItem, InvoiceTemplateConfig } from "../api/invoiceApi";
import type { ProjectItem } from "@/modules/projects/api/projectApi";
import type { CustomerResponse } from "@/modules/customers/types/customer.types";
import { formatCurrency, getCurrencySymbol } from "@/shared/utils/formatters";
import { WEBLIIX_LOGO_URL } from "@/shared/constants/app.constants";

interface Props {
  invoice: InvoiceItem;
  template: InvoiceTemplateConfig;
  project?: ProjectItem | null;
  customer?: CustomerResponse | null;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeInvoiceHtml(html: string): string {
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<\/?(?:iframe|object|embed|form)[^>]*>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
}

function scopeInvoiceCss(css: string, scopeClass = "webliix-invoice-custom-scope"): string {
  if (!css || !css.trim()) return "";
  const safeCss = css.replace(/<\/style>/gi, "");
  return `.${scopeClass} {\n${safeCss}\n}`;
}

export function resolveInvoiceTemplateVariables(
  rawText: string | undefined,
  invoice: InvoiceItem,
  project?: ProjectItem | null,
  customer?: CustomerResponse | null,
  template?: InvoiceTemplateConfig,
  options?: { htmlMode?: boolean }
): string {
  if (!rawText) return "";
  const htmlMode = Boolean(options?.htmlMode);
  const esc = (v: string) => (htmlMode ? escapeHtml(v) : v);

  const currency = (invoice.currency || invoice.projectCurrency || project?.currency || customer?.preferredCurrency || "INR").toUpperCase();
  const projectName = invoice.projectName || project?.projectName || invoice.project?.projectName || "Engineering Services";
  const projectCode = invoice.projectCode || project?.projectCode || invoice.project?.projectCode || "GENERAL";
  const customerCompany =
    invoice.customerCompanyName ||
    customer?.companyName ||
    invoice.customer?.companyName ||
    invoice.customerName ||
    "Webliix Client";
  const customerContact =
    invoice.customerName ||
    customer?.contactPerson ||
    invoice.customer?.contactPerson ||
    customerCompany;
  const customerEmail = invoice.customer?.email || customer?.email || "";
  const customerAddress = [customer?.address, customer?.city, customer?.state, customer?.country]
    .filter(Boolean)
    .join(", ");
  const customerCountry = invoice.customerCountry || customer?.country || customerAddress || "Global";
  const issueDate = invoice.issueDate ? new Date(invoice.issueDate).toLocaleDateString("en-GB") : new Date().toLocaleDateString("en-GB");
  const dueDate = invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString("en-GB") : "Upon Receipt";
  const fxRate = invoice.exchangeRateToInr ? Number(invoice.exchangeRateToInr).toFixed(2) : "1.00";
  const inrTotal =
    invoice.inrTotalAmount ??
    (currency === "INR" ? invoice.totalAmount : Number(invoice.totalAmount || 0) * Number(invoice.exchangeRateToInr || 1));
  const pendingVal = invoice.pendingAmount ?? Math.max(0, (invoice.totalAmount || 0) - (invoice.paidAmount || 0));

  const fmt = (amt?: number | null) => formatCurrency(amt ?? 0, currency);
  const accent = template?.accentColor || "#0f172a";

  const itemsRowsHtml =
    invoice.items && invoice.items.length > 0
      ? invoice.items
          .map((item, idx) => {
            const lineTotal = item.totalPrice ?? (item.quantity || 1) * (item.unitPrice || 0);
            return `<tr>
              <td>${item.quantity || 1}</td>
              <td>${idx + 1}</td>
              <td><strong>${escapeHtml(item.itemName || "Deliverable")}</strong>${
                item.description ? `<div style="font-size:11px;color:#64748b;margin-top:2px;">${escapeHtml(item.description)}</div>` : ""
              }</td>
              <td class="text-right">${escapeHtml(fmt(item.unitPrice || 0))}</td>
              <td class="text-right"><strong>${escapeHtml(fmt(lineTotal))}</strong></td>
            </tr>`;
          })
          .join("\n")
      : `<tr>
          <td>1</td>
          <td>01</td>
          <td><strong>${escapeHtml(projectName)}</strong></td>
          <td class="text-right">${escapeHtml(fmt(invoice.subtotal || invoice.totalAmount || 0))}</td>
          <td class="text-right"><strong>${escapeHtml(fmt(invoice.totalAmount || 0))}</strong></td>
        </tr>`;

  const fxNoteHtml =
    template?.showExchangeRateNote !== false && currency !== "INR" && Number(invoice.exchangeRateToInr || 1) > 1
      ? `<div style="margin-top:10px;padding:8px 12px;border-radius:6px;background:#eff6ff;border:1px solid #bfdbfe;color:#1e40af;font-size:11.5px;font-weight:700;">
          FX Record (${escapeHtml(invoice.exchangeRateDate || "Snapshot")}): 1 ${escapeHtml(currency)} = ${escapeHtml(formatCurrency(invoice.exchangeRateToInr, "INR"))} • CRM INR Equivalent: ${escapeHtml(formatCurrency(inrTotal, "INR"))}
        </div>`
      : "";

  const statusText = (invoice.status || "DRAFT").toUpperCase();
  const statusBg = statusText === "PAID" ? "#dcfce7" : statusText === "OVERDUE" ? "#fee2e2" : "#fef3c7";
  const statusFg = statusText === "PAID" ? "#15803d" : statusText === "OVERDUE" ? "#b91c1c" : "#b45309";
  const statusBadgeHtml = `<span style="display:inline-block;padding:2px 8px;border-radius:4px;font-size:11px;font-weight:800;background:${statusBg};color:${statusFg};">${escapeHtml(statusText)}</span>`;

  // Pre-resolve nested variables in template strings cleanly
  const resolveInner = (s?: string) => {
    if (!s) return "";
    return s
      .split("{{INVOICE_NUMBER}}").join(invoice.invoiceNumber || "DRAFT")
      .split("{{PROJECT_NAME}}").join(projectName)
      .split("{{PROJECT_CODE}}").join(projectCode)
      .split("{{CURRENCY}}").join(currency)
      .split("{{COMPANY_EMAIL}}").join(template?.companyEmail || "contact@webliix.com")
      .split("{{COMPANY_PHONE}}").join(template?.companyPhone || "+91 93101 81569")
      .split("{{COMPANY_WEBSITE}}").join(template?.companyWebsite || "https://webliix.com")
      .split("{{COMPANY_ADDRESS}}").join(template?.companyAddress || "")
      .split("{{COMPANY_NAME}}").join(template?.companyName || "Webliix Hub")
      .split("{{CUSTOMER_COMPANY}}").join(customerCompany)
      .split("{{CUSTOMER_NAME}}").join(customerContact)
      .split("{{TOTAL_AMOUNT}}").join(fmt(invoice.totalAmount || 0))
      .split("{{PAID_AMOUNT}}").join(fmt(invoice.paidAmount || 0))
      .split("{{PENDING_AMOUNT}}").join(fmt(pendingVal))
      .split("{{EXCHANGE_RATE}}").join(fxRate)
      .split("{{INR_TOTAL_AMOUNT}}").join(formatCurrency(inrTotal, "INR"))
      .split("{{ISSUE_DATE}}").join(issueDate)
      .split("{{DUE_DATE}}").join(dueDate);
  };

  const replacements: Record<string, string> = {
    "{{COMPANY_NAME}}": esc(template?.companyName || "Webliix Hub"),
    "{{COMPANY_TAGLINE}}": esc(template?.companyTagline || ""),
    "{{COMPANY_LOGO_URL}}": esc(template?.logoUrl || WEBLIIX_LOGO_URL),
    "{{COMPANY_ADDRESS}}": esc(template?.companyAddress || ""),
    "{{COMPANY_EMAIL}}": esc(template?.companyEmail || "contact@webliix.com"),
    "{{COMPANY_PHONE}}": esc(template?.companyPhone || "+91 93101 81569"),
    "{{COMPANY_WEBSITE}}": esc(template?.companyWebsite || "https://webliix.com"),
    "{{TAX_LABEL}}": esc(template?.taxLabel || "Tax ID"),
    "{{TAX_NUMBER}}": esc(template?.taxRegistrationNumber || ""),
    "{{ACCENT_COLOR}}": accent,
    "{{INVOICE_NUMBER}}": esc(invoice.invoiceNumber || "DRAFT"),
    "{{INVOICE_STATUS}}": esc(invoice.status || "DRAFT"),
    "{{PROJECT_NAME}}": esc(projectName),
    "{{PROJECT_CODE}}": esc(projectCode),
    "{{PROJECT_STATUS}}": esc(project?.status || "ACTIVE"),
    "{{PROJECT_BUDGET}}": esc(
      project?.budget != null ? formatCurrency(project.budget, project.currency || currency) : fmt(invoice.totalAmount)
    ),
    "{{CUSTOMER_NAME}}": esc(customerContact),
    "{{CUSTOMER_COMPANY}}": esc(customerCompany),
    "{{CUSTOMER_EMAIL}}": esc(customerEmail),
    "{{CUSTOMER_ADDRESS}}": esc(customerAddress || customerCountry),
    "{{CUSTOMER_COUNTRY}}": esc(customerCountry),
    "{{CUSTOMER_ID}}": esc(String(invoice.customerId || customer?.id || invoice.id || "")),
    "{{CURRENCY}}": esc(currency),
    "{{CURRENCY_SYMBOL}}": esc(getCurrencySymbol(currency)),
    "{{SUBTOTAL_AMOUNT}}": esc(fmt(invoice.subtotal || invoice.totalAmount || 0)),
    "{{TAX_AMOUNT}}": esc(fmt(invoice.taxAmount || 0)),
    "{{DISCOUNT_AMOUNT}}": esc(fmt(invoice.discountAmount || 0)),
    "{{TOTAL_AMOUNT}}": esc(fmt(invoice.totalAmount || 0)),
    "{{PAID_AMOUNT}}": esc(fmt(invoice.paidAmount || 0)),
    "{{PENDING_AMOUNT}}": esc(fmt(pendingVal)),
    "{{ISSUE_DATE}}": esc(issueDate),
    "{{DUE_DATE}}": esc(dueDate),
    "{{EXCHANGE_RATE}}": esc(fxRate),
    "{{EXCHANGE_RATE_DATE}}": esc(invoice.exchangeRateDate || issueDate),
    "{{INR_TOTAL_AMOUNT}}": esc(formatCurrency(inrTotal, "INR")),
    "{{BILL_TO_LABEL}}": esc(template?.billToLabel || "Bill To"),
    "{{SHIP_TO_LABEL}}": esc(template?.shipToLabel || "Project & Delivery"),
    "{{DELIVERY_METHOD}}": esc(template?.deliveryMethodText || "Digital Engineering & Software Services"),
    "{{PAYMENT_TERMS}}": esc(resolveInner(template?.paymentTermsText || "Contractual Milestone Schedule ({{CURRENCY}})")),
    "{{PAYMENT_INSTRUCTIONS}}": esc(resolveInner(template?.paymentInstructions)),
    "{{TERMS_AND_CONDITIONS}}": esc(resolveInner(template?.termsAndConditions)),
    "{{THANK_YOU_MESSAGE}}": esc(resolveInner(template?.thankYouMessage || "Thank you for your business!")),
    "{{SIGNATORY_NAME}}": esc(resolveInner(template?.signatoryName || "")),
    "{{FOOTER_TEXT}}": esc(resolveInner(template?.footerText || "")),
    "{{NOTES}}": esc(invoice.notes || ""),
    // Safe HTML Partials
    "{{ITEMS_ROWS_HTML}}": itemsRowsHtml,
    "{{FX_NOTE_HTML}}": fxNoteHtml,
    "{{STATUS_BADGE_HTML}}": statusBadgeHtml,
  };

  let output = rawText;
  Object.entries(replacements).forEach(([token, val]) => {
    output = output.split(token).join(val);
  });
  return output;
}

export function OfficialInvoiceDocument({ invoice, template, project, customer }: Props) {
  const accent = template.accentColor || "#0f172a";
  const invCurrency = (invoice.currency || invoice.projectCurrency || project?.currency || customer?.preferredCurrency || "INR").toUpperCase();
  const fmt = (amt?: number | null) => formatCurrency(amt ?? 0, invCurrency);

  // Full Custom HTML + CSS Invoice Mode
  if (template.useCustomHtml && template.customHtmlBody?.trim()) {
    const resolvedCss = scopeInvoiceCss(
      resolveInvoiceTemplateVariables(template.customCss || "", invoice, project, customer, template, { htmlMode: false })
    );
    const resolvedHtml = sanitizeInvoiceHtml(
      resolveInvoiceTemplateVariables(template.customHtmlBody, invoice, project, customer, template, { htmlMode: true })
    );

    return (
      <Box sx={{ bgcolor: "#ffffff", width: "100%" }}>
        {resolvedCss && <style>{resolvedCss}</style>}
        <div
          className="webliix-invoice-custom-scope"
          dangerouslySetInnerHTML={{ __html: resolvedHtml }}
        />
      </Box>
    );
  }

  const clientCompany =
    invoice.customerCompanyName ||
    customer?.companyName ||
    invoice.customer?.companyName ||
    invoice.customerName ||
    "Webliix Client";
  const clientContact =
    invoice.customerName ||
    customer?.contactPerson ||
    invoice.customer?.contactPerson ||
    clientCompany;
  const clientAddress = [customer?.address, customer?.city, customer?.state, customer?.country]
    .filter(Boolean)
    .join(", ");

  const resolvedTitle = resolveInvoiceTemplateVariables(
    template.titleText || template.invoiceTitle || "INVOICE #{{INVOICE_NUMBER}}",
    invoice,
    project,
    customer,
    template
  );
  const resolvedHeaderNote = resolveInvoiceTemplateVariables(template.headerNote, invoice, project, customer, template);
  const resolvedPaymentInst = resolveInvoiceTemplateVariables(template.paymentInstructions, invoice, project, customer, template);
  const resolvedTerms = resolveInvoiceTemplateVariables(template.termsAndConditions, invoice, project, customer, template);
  const resolvedThankYou = resolveInvoiceTemplateVariables(template.thankYouMessage || "Thank you for your business!", invoice, project, customer, template);
  const resolvedSignatory = resolveInvoiceTemplateVariables(template.signatoryName || "", invoice, project, customer, template);
  const resolvedFooter = resolveInvoiceTemplateVariables(template.footerText, invoice, project, customer, template);

  const pendingVal = invoice.pendingAmount ?? Math.max(0, (invoice.totalAmount || 0) - (invoice.paidAmount || 0));

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5, bgcolor: "#ffffff" }}>
      {/* Header: Brand & Dates */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "flex-start" },
          gap: 2,
          pb: 1.5,
          borderBottom: `2px solid ${accent}`,
        }}
      >
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
            <Box
              component="img"
              src={template.logoUrl || WEBLIIX_LOGO_URL}
              alt={template.companyName || "Webliix"}
              sx={{ height: 42, maxWidth: 160, objectFit: "contain" }}
            />
            <Box>
              <Typography variant="subtitle1" fontWeight={900} color={accent} lineHeight={1.2}>
                {template.companyName || "Webliix"}
              </Typography>
              {template.companyTagline && (
                <Typography variant="caption" color="text.secondary" display="block">
                  {template.companyTagline}
                </Typography>
              )}
            </Box>
          </Box>
          {template.showTaxRegistration !== false && template.taxRegistrationNumber && (
            <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ display: "block", mt: 0.75 }}>
              {template.taxLabel || "Tax ID"}: {template.taxRegistrationNumber}
            </Typography>
          )}
        </Box>

        <Box sx={{ textAlign: { xs: "left", sm: "right" } }}>
          <Typography variant="body2" fontWeight={800} color={accent}>
            DATE: {invoice.issueDate ? new Date(invoice.issueDate).toLocaleDateString("en-GB") : new Date().toLocaleDateString("en-GB")}
          </Typography>
          <Typography variant="caption" fontWeight={700} color="text.secondary" display="block">
            CURRENCY: {invCurrency}
          </Typography>
        </Box>
      </Box>

      {/* Invoice Title */}
      <Box sx={{ textAlign: "center", my: 0.5 }}>
        <Typography variant="h5" fontWeight={900} letterSpacing="0.04em" sx={{ color: accent }}>
          {resolvedTitle}
        </Typography>
        {resolvedHeaderNote && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {resolvedHeaderNote}
          </Typography>
        )}
      </Box>

      {/* Bill To / Project Context */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
          gap: 2.5,
          border: "1px solid #cbd5e1",
          borderRadius: 1.5,
          p: 2,
          bgcolor: "#f8fafc",
        }}
      >
        <Box>
          <Typography variant="subtitle2" fontWeight={900} color={accent} sx={{ borderBottom: "1px solid #cbd5e1", pb: 0.5, mb: 1 }}>
            {template.billToLabel || "Bill To"}
          </Typography>
          <Typography variant="body2"><strong>Company:</strong> {clientCompany}</Typography>
          <Typography variant="body2"><strong>Contact:</strong> {clientContact}</Typography>
          <Typography variant="body2"><strong>Client ID:</strong> #{invoice.customerId || customer?.id || invoice.id}</Typography>
          {template.showCustomerAddress !== false && (clientAddress || invoice.customerCountry) && (
            <Typography variant="body2"><strong>Region:</strong> {clientAddress || invoice.customerCountry}</Typography>
          )}
        </Box>

        <Box>
          <Typography variant="subtitle2" fontWeight={900} color={accent} sx={{ borderBottom: "1px solid #cbd5e1", pb: 0.5, mb: 1 }}>
            {template.shipToLabel || "Project & Delivery"}
          </Typography>
          {template.showProjectDetails !== false ? (
            <>
              <Typography variant="body2">
                <strong>Project:</strong> {invoice.projectName || project?.projectName || "General Services"}
              </Typography>
              {(invoice.projectCode || project?.projectCode) && (
                <Typography variant="body2">
                  <strong>Project Code:</strong> {invoice.projectCode || project?.projectCode}
                </Typography>
              )}
              {project?.startDate && (
                <Typography variant="body2">
                  <strong>Engagement Start:</strong> {new Date(project.startDate).toLocaleDateString("en-GB")}
                </Typography>
              )}
            </>
          ) : (
            <Typography variant="body2"><strong>Delivery:</strong> {template.deliveryMethodText || "Digital Engineering & Software Services"}</Typography>
          )}
          <Typography variant="body2"><strong>Status:</strong> {invoice.status || "DRAFT"}</Typography>
        </Box>
      </Box>

      {/* Meta Strip */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(4, 1fr)" },
          gap: 1.5,
          border: "1px solid #cbd5e1",
          borderRadius: 1,
          p: 1.5,
          bgcolor: "#f1f5f9",
          textAlign: "center",
        }}
      >
        <Box>
          <Typography variant="caption" fontWeight={800} color="text.secondary">PAYMENT DUE</Typography>
          <Typography variant="body2" fontWeight={800}>
            {invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString("en-GB") : "Upon Receipt"}
          </Typography>
        </Box>
        <Box>
          <Typography variant="caption" fontWeight={800} color="text.secondary">BILLING CURRENCY</Typography>
          <Typography variant="body2" fontWeight={800}>{invCurrency}</Typography>
        </Box>
        <Box>
          <Typography variant="caption" fontWeight={800} color="text.secondary">TAX</Typography>
          <Typography variant="body2" fontWeight={800}>{fmt(invoice.taxAmount || 0)}</Typography>
        </Box>
        <Box>
          <Typography variant="caption" fontWeight={800} color="text.secondary">PAID TO DATE</Typography>
          <Typography variant="body2" fontWeight={800} color={invoice.status === "PAID" ? "success.main" : "warning.main"}>
            {fmt(invoice.paidAmount || 0)}
          </Typography>
        </Box>
      </Box>

      {/* Itemized Table */}
      <TableContainer sx={{ border: "1px solid #cbd5e1", borderRadius: 1 }}>
        <Table size="small">
          <TableHead sx={{ bgcolor: accent }}>
            <TableRow>
              <TableCell sx={{ color: "#ffffff", fontWeight: 800 }}>Qty.</TableCell>
              <TableCell sx={{ color: "#ffffff", fontWeight: 800 }}>#</TableCell>
              <TableCell sx={{ color: "#ffffff", fontWeight: 800 }}>Description</TableCell>
              <TableCell sx={{ color: "#ffffff", fontWeight: 800, textAlign: "right" }}>Unit Price</TableCell>
              <TableCell sx={{ color: "#ffffff", fontWeight: 800, textAlign: "right" }}>Line Total</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {invoice.items && invoice.items.length > 0 ? (
              invoice.items.map((item, idx) => (
                <TableRow key={idx} sx={{ "&:nth-of-type(even)": { bgcolor: "#f8fafc" } }}>
                  <TableCell sx={{ fontWeight: 600 }}>{item.quantity || 1}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{idx + 1}</TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={700}>{item.itemName}</Typography>
                    {item.description && (
                      <Typography variant="caption" color="text.secondary">{item.description}</Typography>
                    )}
                  </TableCell>
                  <TableCell sx={{ textAlign: "right", fontWeight: 600 }}>{fmt(item.unitPrice || 0)}</TableCell>
                  <TableCell sx={{ textAlign: "right", fontWeight: 800 }}>
                    {fmt(item.totalPrice ?? (item.quantity || 1) * (item.unitPrice || 0))}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>1</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>01</TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight={700}>
                    {invoice.projectName || project?.projectName || "Software Engineering & Deliverables"}
                  </Typography>
                </TableCell>
                <TableCell sx={{ textAlign: "right", fontWeight: 600 }}>{fmt(invoice.subtotal || invoice.totalAmount || 0)}</TableCell>
                <TableCell sx={{ textAlign: "right", fontWeight: 800 }}>{fmt(invoice.totalAmount || 0)}</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Financial Totals Block */}
      <Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, justifyContent: "space-between", gap: 2 }}>
        <Box sx={{ flex: 1, display: "flex", flexDirection: "column", gap: 1 }}>
          {resolvedPaymentInst && (
            <Box sx={{ p: 1.5, borderRadius: 1, bgcolor: "#f8fafc", border: "1px solid #cbd5e1" }}>
              <Typography variant="caption" fontWeight={800} color={accent} display="block" gutterBottom>
                PAYMENT INSTRUCTIONS
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: "pre-wrap" }}>
                {resolvedPaymentInst}
              </Typography>
            </Box>
          )}
          {template.showExchangeRateNote !== false && invCurrency !== "INR" && Number(invoice.exchangeRateToInr || 1) > 1 && (
            <Box sx={{ p: 1.25, borderRadius: 1, bgcolor: "#eff6ff", border: "1px solid #bfdbfe" }}>
              <Typography variant="caption" fontWeight={700} color="#1e40af" display="block">
                FX Record ({invoice.exchangeRateDate || "Snapshot"}): 1 {invCurrency} = {formatCurrency(invoice.exchangeRateToInr ?? 1, "INR")} • CRM Reporting Value: {formatCurrency(invoice.inrTotalAmount ?? (invoice.totalAmount * Number(invoice.exchangeRateToInr ?? 1)), "INR")}
              </Typography>
            </Box>
          )}
        </Box>

        <Box sx={{ width: { xs: "100%", sm: 360 }, border: "1px solid #cbd5e1", borderRadius: 1.5, p: 2, bgcolor: "#f8fafc", display: "flex", flexDirection: "column", gap: 1 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography variant="body2" color="text.secondary" fontWeight={600}>Subtotal:</Typography>
            <Typography variant="body2" fontWeight={700}>{fmt(invoice.subtotal || invoice.totalAmount || 0)}</Typography>
          </Box>
          {(invoice.taxAmount || 0) > 0 && (
            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
              <Typography variant="body2" color="text.secondary" fontWeight={600}>Tax:</Typography>
              <Typography variant="body2" fontWeight={700}>{fmt(invoice.taxAmount)}</Typography>
            </Box>
          )}
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography variant="body2" color="text.secondary" fontWeight={600}>Discount:</Typography>
            <Typography variant="body2" fontWeight={700}>{fmt(invoice.discountAmount || 0)}</Typography>
          </Box>
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography variant="body2" color="success.main" fontWeight={700}>Paid Amount:</Typography>
            <Typography variant="body2" fontWeight={800} color="success.main">{fmt(invoice.paidAmount || 0)}</Typography>
          </Box>

          <Box
            sx={{
              p: 1.25,
              bgcolor: pendingVal > 0 ? "#fef3c7" : "#dcfce7",
              borderRadius: 1,
              border: `1px solid ${pendingVal > 0 ? "#f59e0b" : "#16a34a"}`,
              textAlign: "center",
            }}
          >
            <Typography variant="subtitle2" fontWeight={900} color={pendingVal > 0 ? "#b45309" : "#15803d"}>
              {pendingVal > 0 ? `Remaining Due: ${fmt(pendingVal)}` : "Status: Paid in Full"}
            </Typography>
          </Box>

          <Divider />
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Typography variant="h6" fontWeight={900}>Total ({invCurrency}):</Typography>
            <Typography variant="h5" fontWeight={900} color={accent}>
              {fmt(invoice.totalAmount || 0)}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Thank You, Signatory & Terms */}
      {(resolvedThankYou || resolvedSignatory || resolvedTerms) && (
        <Box sx={{ pt: 1.5, borderTop: "1px dashed #cbd5e1", display: "flex", flexDirection: "column", gap: 0.75 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 1, alignItems: "baseline" }}>
            {resolvedThankYou && (
              <Typography variant="subtitle2" fontWeight={800} sx={{ fontStyle: "italic", color: accent }}>
                {resolvedThankYou}
              </Typography>
            )}
            {resolvedSignatory && (
              <Typography variant="caption" fontWeight={700} color="text.secondary">
                {resolvedSignatory}
              </Typography>
            )}
          </Box>
          {resolvedTerms && (
            <Box>
              <Typography variant="caption" fontWeight={800} color={accent} display="block">
                TERMS &amp; CONDITIONS
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: "pre-wrap", display: "block", mt: 0.25 }}>
                {resolvedTerms}
              </Typography>
            </Box>
          )}
        </Box>
      )}

      <Box sx={{ textAlign: "center", pt: 1.25, borderTop: `2px solid ${accent}` }}>
        <Typography variant="caption" fontWeight={700} color="#334155" sx={{ display: "block" }}>
          {resolvedFooter || `${template.companyAddress || ""} | ${template.companyEmail || ""} | ${template.companyPhone || ""} | ${template.companyWebsite || ""}`}
        </Typography>
      </Box>
    </Box>
  );
}
