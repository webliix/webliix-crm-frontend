import { useState, useEffect } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Alert from "@mui/material/Alert";
import Chip from "@mui/material/Chip";
import MenuItem from "@mui/material/MenuItem";
import CircularProgress from "@mui/material/CircularProgress";
import Collapse from "@mui/material/Collapse";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PreviewIcon from "@mui/icons-material/Preview";
import SendIcon from "@mui/icons-material/Send";
import { AppDialog } from "@/shared/components/ui/dialog";
import { AppButton } from "@/shared/components/ui/button";
import { AppTextField } from "@/shared/components/ui/form";
import { useActiveEmailTemplates } from "@/modules/settings/hooks/useActiveEmailTemplates";
import { emailTemplatesApi } from "@/modules/settings/api/emailTemplates.api";
import { customerService } from "../services/customer.service";
import { tokens } from "@/theme/tokens";

interface SendCustomerEmailDialogProps {
  open: boolean;
  onClose: () => void;
  customer?: {
    id: number;
    companyName?: string;
    contactPerson?: string;
    email?: string;
  } | null;
  onSuccess?: () => void;
}

function interpolateTemplateText(
  raw: string,
  customer?: { companyName?: string; contactPerson?: string } | null
): string {
  const clientName = customer?.contactPerson || customer?.companyName || "Valued Client";
  const company = customer?.companyName || clientName;
  return raw
    .replace(/\{\{CLIENT_NAME\}\}/gi, clientName)
    .replace(/\{\{NAME\}\}/gi, clientName)
    .replace(/\{\{COMPANY_NAME\}\}/gi, company);
}

export function SendCustomerEmailDialog({
  open,
  onClose,
  customer,
  onSuccess,
}: SendCustomerEmailDialogProps) {
  const [recipientEmail, setRecipientEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [ctaText, setCtaText] = useState("Access Client Portal");
  const [ctaUrl, setCtaUrl] = useState("https://login.webliix.com");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewHtml, setPreviewHtml] = useState<string>("");
  const [loadingPreview, setLoadingPreview] = useState(false);

  const {
    templates: crmTemplates,
    selectedKey: templateKey,
    setSelectedKey: setTemplateKey,
    activeTemplate,
  } = useActiveEmailTemplates(open, "client-direct-message");

  useEffect(() => {
    if (customer && open) {
      setRecipientEmail(customer.email || "");
      setSubject("");
      setMessage(
        "We are reaching out with an update regarding your active projects and account in your Webliix workspace.\n\nPlease review the latest details in your Client Portal or reply directly to this email if you need any assistance."
      );
      setCtaText("Access Client Portal");
      setCtaUrl("https://login.webliix.com");
      setError(null);
      setSentSuccess(false);
      setShowPreview(false);
      setPreviewHtml("");
    }
  }, [customer, open]);

  // Synchronize subject from Settings template once loaded
  useEffect(() => {
    if (!open || !customer || !activeTemplate) return;
    if (!subject.trim()) {
      const tplSubject = activeTemplate.subject || "";
      if (tplSubject && !tplSubject.includes("{{SUBJECT}}")) {
        setSubject(interpolateTemplateText(tplSubject, customer));
      } else {
        setSubject(`Update regarding your Webliix account - ${customer.companyName || customer.contactPerson || ""}`.trim());
      }
    }
  }, [open, customer, activeTemplate]);

  const handleTemplateSelect = (nextKey: string) => {
    setTemplateKey(nextKey);
    const chosen = crmTemplates.find((t) => t.templateKey === nextKey);
    if (chosen && chosen.subject && !chosen.subject.includes("{{SUBJECT}}") && customer) {
      setSubject(interpolateTemplateText(chosen.subject, customer));
    }
    setPreviewHtml("");
  };

  const handleTogglePreview = async () => {
    const next = !showPreview;
    setShowPreview(next);
    if (!next || !activeTemplate || !customer) return;
    setLoadingPreview(true);
    try {
      const recipientName = customer.contactPerson || customer.companyName || "Valued Client";
      const htmlMessage = message
        .trim()
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\r?\n/g, "<br/>");
      const html = await emailTemplatesApi.preview(activeTemplate.id, undefined, {
        CLIENT_NAME: recipientName,
        NAME: recipientName,
        COMPANY_NAME: customer.companyName || recipientName,
        SUBJECT: subject.trim() || activeTemplate.subject,
        TITLE: subject.trim() || activeTemplate.subject,
        MESSAGE: htmlMessage,
        CTA_TEXT: ctaText.trim() || "Access Client Portal",
        CTA_URL: ctaUrl.trim() || "https://login.webliix.com",
      });
      setPreviewHtml(html);
    } catch {
      setPreviewHtml("");
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer?.id) return;

    if (!recipientEmail.trim()) {
      setError("Recipient email address is required.");
      return;
    }
    if (!subject.trim()) {
      setError("Email subject cannot be empty.");
      return;
    }
    if (!message.trim()) {
      setError("Email message body cannot be empty.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await customerService.sendEmail(customer.id, {
        subject: subject.trim(),
        message: message.trim(),
        recipientEmail: recipientEmail.trim(),
        ctaText: ctaText.trim() || undefined,
        ctaUrl: ctaUrl.trim() || undefined,
        templateKey: templateKey || "client-direct-message",
      });
      setSentSuccess(true);
      setTimeout(() => {
        if (onSuccess) onSuccess();
        onClose();
      }, 1200);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Failed to dispatch email.");
    } finally {
      setLoading(false);
    }
  };

  if (!customer) return null;

  const senderBadge = activeTemplate
    ? `${activeTemplate.senderName || "Webliix Team"} <${activeTemplate.senderEmail || "contact@webliix.com"}>`
    : "contact@webliix.com";

  return (
    <AppDialog
      open={open}
      onClose={loading ? undefined : onClose}
      size="md"
      title={
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: "8px",
              bgcolor: tokens.colors.primary.light,
              color: tokens.colors.primary.main,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <EmailOutlinedIcon sx={{ fontSize: 20 }} />
          </Box>
          <Box>
            <Typography variant="h6" fontWeight={700} color={tokens.colors.secondary[900]}>
              Send Direct Email
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Uses Settings Email Template &amp; Header/Footer Layout
            </Typography>
          </Box>
        </Box>
      }
      subtitle={`Recipient: ${customer.companyName || customer.contactPerson}`}
    >
      <Box component="form" onSubmit={handleSend} sx={{ display: "grid", gap: 2.25, pt: 1 }}>
        {error && <Alert severity="error">{error}</Alert>}
        {sentSuccess && (
          <Alert severity="success">
            Email sent successfully to {recipientEmail}! Closing window...
          </Alert>
        )}

        {/* Sender details badge */}
        <Box
          sx={{
            p: 1.5,
            borderRadius: tokens.borderRadius.sm,
            bgcolor: tokens.colors.secondary[50],
            border: `1px solid ${tokens.colors.secondary[200]}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1,
          }}
        >
          <Typography variant="caption" fontWeight={600} color={tokens.colors.secondary[700]}>
            Sending As:
          </Typography>
          <Chip
            label={senderBadge}
            size="small"
            sx={{
              bgcolor: tokens.colors.primary.main,
              color: "#ffffff",
              fontWeight: 700,
              fontSize: 11,
            }}
          />
        </Box>

        {crmTemplates.length > 0 && (
          <AppTextField
            label="Email Template (from Settings)"
            select
            fullWidth
            value={templateKey}
            onChange={(e) => handleTemplateSelect(e.target.value)}
            disabled={loading || sentSuccess}
          >
            {crmTemplates.map((t) => (
              <MenuItem key={t.id} value={t.templateKey}>
                [{t.category}] {t.templateKey} — {t.subject}
              </MenuItem>
            ))}
          </AppTextField>
        )}

        <AppTextField
          label="Recipient Email"
          value={recipientEmail}
          onChange={(e) => setRecipientEmail(e.target.value)}
          required
          fullWidth
          disabled={loading || sentSuccess}
          helperText={`Salutation "Dear ${customer.contactPerson || customer.companyName || "Valued Client"}," is included automatically by the template.`}
        />

        <AppTextField
          label="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          required
          fullWidth
          disabled={loading || sentSuccess}
        />

        <AppTextField
          label="Message Content"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          multiline
          rows={5}
          fullWidth
          disabled={loading || sentSuccess}
          helperText="Injected directly into {{MESSAGE}} inside the selected Settings email template with its header & footer."
        />

        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
          <AppTextField
            label="Button Label (Optional)"
            value={ctaText}
            onChange={(e) => setCtaText(e.target.value)}
            fullWidth
            disabled={loading || sentSuccess}
          />
          <AppTextField
            label="Button URL (Optional)"
            value={ctaUrl}
            onChange={(e) => setCtaUrl(e.target.value)}
            fullWidth
            disabled={loading || sentSuccess}
          />
        </Box>

        <Collapse in={showPreview}>
          <Box
            sx={{
              border: `1px solid ${tokens.colors.secondary[200]}`,
              borderRadius: 2,
              overflow: "hidden",
              bgcolor: "#f8fafc",
            }}
          >
            <Box sx={{ px: 2, py: 1, borderBottom: `1px solid ${tokens.colors.secondary[200]}`, bgcolor: "#ffffff" }}>
              <Typography variant="caption" fontWeight={700} color="text.secondary">
                Rendered Template Preview (includes Settings Header &amp; Footer)
              </Typography>
            </Box>
            {loadingPreview ? (
              <Box sx={{ p: 4, textAlign: "center" }}>
                <CircularProgress size={24} />
              </Box>
            ) : (
              <Box
                component="iframe"
                title="Direct Email Preview"
                srcDoc={previewHtml}
                sx={{ width: "100%", height: 320, border: "none", bgcolor: "#f8fafc" }}
              />
            )}
          </Box>
        </Collapse>

        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1.5, mt: 0.5 }}>
          <AppButton
            type="button"
            appVariant="secondary"
            startIcon={<PreviewIcon sx={{ fontSize: 16 }} />}
            onClick={handleTogglePreview}
            disabled={!activeTemplate || loading}
          >
            {showPreview ? "Hide Preview" : "Preview Rendered Email"}
          </AppButton>

          <Box sx={{ display: "flex", gap: 1.5 }}>
            <AppButton
              appVariant="secondary"
              onClick={onClose}
              disabled={loading || sentSuccess}
            >
              Cancel
            </AppButton>
            <AppButton
              type="submit"
              appVariant="primary"
              startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <SendIcon sx={{ fontSize: 16 }} />}
              disabled={loading || sentSuccess}
            >
              {loading ? "Sending..." : "Send Email"}
            </AppButton>
          </Box>
        </Box>
      </Box>
    </AppDialog>
  );
}
