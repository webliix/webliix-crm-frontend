import { useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Alert from "@mui/material/Alert";
import Chip from "@mui/material/Chip";
import MenuItem from "@mui/material/MenuItem";
import CircularProgress from "@mui/material/CircularProgress";
import CampaignOutlinedIcon from "@mui/icons-material/CampaignOutlined";
import SendIcon from "@mui/icons-material/Send";
import { AppDialog } from "@/shared/components/ui/dialog";
import { AppButton } from "@/shared/components/ui/button";
import { AppTextField } from "@/shared/components/ui/form";
import { useActiveEmailTemplates } from "@/modules/settings/hooks/useActiveEmailTemplates";
import { customerService } from "../services/customer.service";
import { tokens } from "@/theme/tokens";

interface BroadcastClientsEmailDialogProps {
  open: boolean;
  onClose: () => void;
  totalClientsCount?: number;
  onSuccess?: (sentCount: number) => void;
}

export function BroadcastClientsEmailDialog({
  open,
  onClose,
  totalClientsCount,
  onSuccess,
}: BroadcastClientsEmailDialogProps) {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const {
    templates: crmTemplates,
    selectedKey: templateKey,
    setSelectedKey: setTemplateKey,
    activeTemplate,
  } = useActiveEmailTemplates(open, "client-broadcast");
  const [ctaText, setCtaText] = useState("Access Client Portal");
  const [ctaUrl, setCtaUrl] = useState("https://login.webliix.com");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentSuccessCount, setSentSuccessCount] = useState<number | null>(null);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!subject.trim()) {
      setError("Email subject line cannot be empty.");
      return;
    }
    if (!message.trim()) {
      setError("Email announcement message cannot be empty.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const count = await customerService.broadcastEmail({
        subject: subject.trim(),
        message: message.trim(),
        templateKey,
        ctaText: ctaText.trim() || undefined,
        ctaUrl: ctaUrl.trim() || undefined,
      });
      setSentSuccessCount(count);
      setTimeout(() => {
        if (onSuccess) onSuccess(count);
        onClose();
        setSentSuccessCount(null);
        setSubject("");
        setMessage("");
      }, 1500);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Failed to dispatch broadcast email to clients.");
    } finally {
      setLoading(false);
    }
  };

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
              bgcolor: tokens.colors.primary.main,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#ffffff",
            }}
          >
            <CampaignOutlinedIcon sx={{ fontSize: 22 }} />
          </Box>
          <Box>
            <Typography variant="h6" fontWeight={800} sx={{ color: tokens.colors.neutral[900], lineHeight: 1.2 }}>
              Broadcast Email to All Clients
            </Typography>
            <Typography variant="caption" sx={{ color: tokens.colors.neutral[500] }}>
              Mass announcement to all active registered clients with verified portal accounts
            </Typography>
          </Box>
        </Box>
      }
      actions={
        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5, width: "100%" }}>
          <AppButton appVariant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </AppButton>
          <AppButton appVariant="primary"
            onClick={handleSend}
            disabled={loading || !subject.trim() || !message.trim()}
            startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <SendIcon sx={{ fontSize: 16 }} />}
          >
            {loading ? "Broadcasting..." : `Send to All Clients${totalClientsCount ? ` (${totalClientsCount})` : ""}`}
          </AppButton>
        </Box>
      }
    >
      <Box component="form" onSubmit={handleSend} sx={{ display: "flex", flexDirection: "column", gap: 2.5, py: 1 }}>
        {sentSuccessCount !== null && (
          <Alert severity="success" sx={{ borderRadius: "8px", fontWeight: 700 }}>
            Broadcast email dispatched successfully to {sentSuccessCount} active clients!
          </Alert>
        )}

        {error && (
          <Alert severity="error" sx={{ borderRadius: "8px" }}>
            {error}
          </Alert>
        )}

        <Box sx={{ p: 2, bgcolor: "#f8fafc", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
            <Typography variant="caption" fontWeight={800} color="#475569" sx={{ textTransform: "uppercase" }}>
              Dispatcher Specifications
            </Typography>
            <Chip
              label={`Sender: ${activeTemplate?.senderEmail || "contact@webliix.com"}`}
              size="small"
              color="primary"
              sx={{ fontWeight: 700, fontSize: "0.75rem" }}
            />
          </Box>
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", lineHeight: 1.5 }}>
            Rendered using the selected template and category/global header &amp; footer configured in System Settings.
          </Typography>
        </Box>

        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "2fr 1fr" }, gap: 2 }}>
          <AppTextField
            label="Template Structure (from Settings)"
            select
            fullWidth
            value={templateKey}
            onChange={(e) => setTemplateKey(e.target.value)}
          >
            {crmTemplates.length > 0 ? (
              crmTemplates.map((t) => (
                <MenuItem key={t.id} value={t.templateKey}>
                  [{t.category}] {t.templateKey} — {t.description || t.subject}
                </MenuItem>
              ))
            ) : (
              <MenuItem value="client-broadcast">client-broadcast</MenuItem>
            )}
          </AppTextField>

          <AppTextField
            label="CTA Button Label"
            fullWidth
            value={ctaText}
            onChange={(e) => setCtaText(e.target.value)}
            placeholder="e.g. Access Client Portal"
          />
        </Box>

        <AppTextField
          label="Email Subject Line"
          fullWidth
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="e.g. Scheduled System Upgrade & Q4 Deliverables Roadmap"
        />

        <AppTextField
          label="Announcement Body & Details"
          fullWidth
          required
          multiline
          rows={6}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type your message to all clients here. Supports line breaks and basic formatting..."
        />

        <AppTextField
          label="Action Button Link (CTA URL)"
          fullWidth
          value={ctaUrl}
          onChange={(e) => setCtaUrl(e.target.value)}
          placeholder="https://login.webliix.com"
        />
      </Box>
    </AppDialog>
  );
}
