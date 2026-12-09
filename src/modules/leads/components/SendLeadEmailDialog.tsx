import { useState, useEffect } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Alert from "@mui/material/Alert";
import Chip from "@mui/material/Chip";
import MenuItem from "@mui/material/MenuItem";
import CircularProgress from "@mui/material/CircularProgress";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import SendIcon from "@mui/icons-material/Send";
import { AppDialog } from "@/shared/components/ui/dialog";
import { AppButton } from "@/shared/components/ui/button";
import { AppTextField } from "@/shared/components/ui/form";
import { useActiveEmailTemplates } from "@/modules/settings/hooks/useActiveEmailTemplates";
import { leadService } from "../services/lead.service";
import { tokens } from "@/theme/tokens";
import type { LeadResponse } from "@/api/generated";

interface SendLeadEmailDialogProps {
  open: boolean;
  onClose: () => void;
  lead?: LeadResponse | null;
  onSuccess?: () => void;
}

export function SendLeadEmailDialog({
  open,
  onClose,
  lead,
  onSuccess,
}: SendLeadEmailDialogProps) {
  const [recipientEmail, setRecipientEmail] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [ctaText, setCtaText] = useState("Discuss Your Project");
  const [ctaUrl, setCtaUrl] = useState("https://webliix.com/contact");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentSuccess, setSentSuccess] = useState(false);
  const {
    templates: crmTemplates,
    selectedKey: templateKey,
    setSelectedKey: setTemplateKey,
    activeTemplate,
  } = useActiveEmailTemplates(open, "lead-direct-message");

  useEffect(() => {
    if (open) {
      const email = lead?.email || "";
      const name = lead?.contactPerson || lead?.companyName || "";
      setRecipientEmail(email);
      setRecipientName(name);
      setSubject("");
      setMessage(
        "Thank you for reaching out to Webliix. We have reviewed your inquiry and project goals.\n\nOur engineering team would be glad to connect for a quick 15-minute discovery consultation to review timeline, technical scope, and next steps."
      );
      setCtaText("Discuss Your Project");
      setCtaUrl("https://webliix.com/contact");
      setError(null);
      setSentSuccess(false);
    }
  }, [lead, open]);

  useEffect(() => {
    if (!open || !activeTemplate) return;
    if (!subject.trim()) {
      const tplSubject = activeTemplate.subject || "";
      if (tplSubject && !tplSubject.includes("{{SUBJECT}}")) {
        const name = recipientName || lead?.contactPerson || lead?.companyName || "Valued Client";
        setSubject(
          tplSubject
            .replace(/\{\{NAME\}\}/gi, name)
            .replace(/\{\{LEAD_NAME\}\}/gi, name)
            .replace(/\{\{CLIENT_NAME\}\}/gi, name)
            .replace(/\{\{COMPANY_NAME\}\}/gi, lead?.companyName || name)
        );
      } else {
        setSubject("Webliix Solutions – Follow-up regarding your project inquiry");
      }
    }
  }, [open, activeTemplate, lead, recipientName]);

  const handleTemplateSelect = (nextKey: string) => {
    setTemplateKey(nextKey);
    const chosen = crmTemplates.find((t) => t.templateKey === nextKey);
    if (chosen && chosen.subject && !chosen.subject.includes("{{SUBJECT}}")) {
      const name = recipientName || lead?.contactPerson || lead?.companyName || "Valued Client";
      setSubject(
        chosen.subject
          .replace(/\{\{NAME\}\}/gi, name)
          .replace(/\{\{LEAD_NAME\}\}/gi, name)
          .replace(/\{\{CLIENT_NAME\}\}/gi, name)
          .replace(/\{\{COMPANY_NAME\}\}/gi, lead?.companyName || name)
      );
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();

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
      await leadService.sendEmail(lead?.id ?? null, {
        recipientEmail: recipientEmail.trim(),
        recipientName: recipientName.trim() || undefined,
        subject: subject.trim(),
        message: message.trim(),
        ctaText: ctaText.trim() || undefined,
        ctaUrl: ctaUrl.trim() || undefined,
        templateKey: templateKey || "lead-direct-message",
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

  const recipientLabel = lead?.contactPerson || lead?.companyName || (recipientEmail ? recipientEmail : "Custom Recipient");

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
              borderRadius: "50%",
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
              Send Lead Email
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Direct email communication containing official Webliix global header & footer
            </Typography>
          </Box>
        </Box>
      }
      subtitle={`Recipient: ${recipientLabel}`}
    >
      <Box component="form" onSubmit={handleSend} sx={{ display: "grid", gap: 2.2, pt: 1 }}>
        {error && <Alert severity="error">{error}</Alert>}
        {sentSuccess && (
          <Alert severity="success">
            Email successfully dispatched to {recipientEmail}! Closing window...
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
          }}
        >
          <Typography variant="caption" fontWeight={600} color={tokens.colors.secondary[700]}>
            Dispatching From:
          </Typography>
          <Chip
            label={activeTemplate?.senderEmail ? `${activeTemplate.senderEmail} (${activeTemplate.senderName || "Settings Template"})` : "contact@webliix.com (Settings Template)"}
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

        {/* Recipient Email & Name row */}
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
          <AppTextField
            label="Recipient Email Address"
            value={recipientEmail}
            onChange={(e) => setRecipientEmail(e.target.value)}
            placeholder="e.g. client@example.com"
            required
            fullWidth
            disabled={loading || sentSuccess}
            helperText="Enter any email address or use the lead's email"
          />
          <AppTextField
            label="Recipient Name (Optional)"
            value={recipientName}
            onChange={(e) => setRecipientName(e.target.value)}
            placeholder="e.g. John Doe / Acme Inc"
            fullWidth
            disabled={loading || sentSuccess}
          />
        </Box>

        {/* Subject */}
        <AppTextField
          label="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          required
          fullWidth
          disabled={loading || sentSuccess}
        />

        {/* Message body */}
        <AppTextField
          label="Email Message Content"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          multiline
          rows={6}
          fullWidth
          disabled={loading || sentSuccess}
          helperText="Write your message here. The global header (with Webliix brand logo), personal greeting, and official global footer will be automatically attached."
        />

        {/* CTA text & URL */}
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
          <AppTextField
            label="Button CTA Text"
            value={ctaText}
            onChange={(e) => setCtaText(e.target.value)}
            fullWidth
            disabled={loading || sentSuccess}
          />
          <AppTextField
            label="Button CTA Link URL"
            value={ctaUrl}
            onChange={(e) => setCtaUrl(e.target.value)}
            fullWidth
            disabled={loading || sentSuccess}
          />
        </Box>

        {/* Action buttons */}
        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5, mt: 1 }}>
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
            {loading ? "Sending Email..." : "Send Email"}
          </AppButton>
        </Box>
      </Box>
    </AppDialog>
  );
}
