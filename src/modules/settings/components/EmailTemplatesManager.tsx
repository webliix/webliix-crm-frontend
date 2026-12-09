import { useState, useEffect, useMemo, useRef } from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Paper from "@mui/material/Paper";
import Chip from "@mui/material/Chip";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Alert from "@mui/material/Alert";
import Switch from "@mui/material/Switch";
import IconButton from "@mui/material/IconButton";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Tooltip from "@mui/material/Tooltip";
import CircularProgress from "@mui/material/CircularProgress";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import InputLabel from "@mui/material/InputLabel";
import FormControl from "@mui/material/FormControl";

import AddIcon from "@mui/icons-material/Add";
import SaveIcon from "@mui/icons-material/Save";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import SendIcon from "@mui/icons-material/Send";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import RefreshIcon from "@mui/icons-material/Refresh";

import {
  EMAIL_CATEGORIES,
  emailTemplatesApi,
  type EmailCategory,
  type EmailLayoutScope,
  type EmailLayoutsConfig,
  type EmailTemplateItem,
  type GlobalEmailLayout,
} from "../api/emailTemplates.api";

const COMMON_VARIABLES = [
  "{{NAME}}",
  "{{CLIENT_NAME}}",
  "{{COMPANY_NAME}}",
  "{{EMAIL}}",
  "{{PROJECT_NAME}}",
  "{{INVOICE_NUMBER}}",
  "{{AMOUNT}}",
  "{{DUE_DATE}}",
  "{{TICKET_NUMBER}}",
  "{{TITLE}}",
  "{{SUBJECT}}",
  "{{MESSAGE}}",
  "{{PORTAL_URL}}",
  "{{CTA_TEXT}}",
  "{{CTA_URL}}",
];

const CATEGORY_COLOR_MAP: Record<EmailCategory, "primary" | "info" | "success" | "warning"> = {
  AUTOMATED: "primary",
  SUPPORT: "info",
  MANUAL: "success",
  NOTIFICATION: "warning",
};

export function EmailTemplatesManager() {
  const [templates, setTemplates] = useState<EmailTemplateItem[]>([]);
  const [layouts, setLayouts] = useState<EmailLayoutsConfig>({
    globalLayout: { headerHtml: "", footerHtml: "" },
    categoryLayouts: {},
  });
  const [loading, setLoading] = useState(true);
  const [categoryTab, setCategoryTab] = useState<"ALL" | EmailCategory>("ALL");
  const [search, setSearch] = useState("");

  // Layout editor state
  const [layoutScope, setLayoutScope] = useState<EmailLayoutScope>("GLOBAL");
  const [draftLayout, setDraftLayout] = useState<GlobalEmailLayout>({ headerHtml: "", footerHtml: "" });
  const [savingLayout, setSavingLayout] = useState(false);
  const [layoutAlert, setLayoutAlert] = useState<string | null>(null);

  // Create / Edit modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplateItem | null>(null);
  const [editorTab, setEditorTab] = useState<"code" | "preview">("code");
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [formKey, setFormKey] = useState("");
  const [formCategory, setFormCategory] = useState<EmailCategory>("MANUAL");
  const [formSenderEmail, setFormSenderEmail] = useState("noreply@webliix.com");
  const [formSenderName, setFormSenderName] = useState("Webliix Team");
  const [formSubject, setFormSubject] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formSampleVars, setFormSampleVars] = useState("");
  const [formHtmlContent, setFormHtmlContent] = useState("");
  const [formPlainText, setFormPlainText] = useState("");
  const [formHeaderHtml, setFormHeaderHtml] = useState("");
  const [formFooterHtml, setFormFooterHtml] = useState("");
  const [editorPreviewHtml, setEditorPreviewHtml] = useState("");

  const htmlEditorRef = useRef<HTMLTextAreaElement | null>(null);

  // Preview & Test Send modals
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [previewSubject, setPreviewSubject] = useState("");
  const [previewHtml, setPreviewHtml] = useState("");
  const [testModalOpen, setTestModalOpen] = useState(false);
  const [testTarget, setTestTarget] = useState<EmailTemplateItem | null>(null);
  const [testEmail, setTestEmail] = useState("");
  const [sendingTest, setSendingTest] = useState(false);
  const [testAlert, setTestAlert] = useState<{ success: boolean; message: string } | null>(null);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [tmplRes, layoutRes] = await Promise.allSettled([
        emailTemplatesApi.getAll(),
        emailTemplatesApi.getLayouts(),
      ]);
      if (tmplRes.status === "fulfilled") {
        setTemplates(tmplRes.value);
      }
      if (layoutRes.status === "fulfilled" && layoutRes.value) {
        setLayouts(layoutRes.value);
        setDraftLayout(
          layoutScope === "GLOBAL"
            ? layoutRes.value.globalLayout
            : layoutRes.value.categoryLayouts?.[layoutScope] || { headerHtml: "", footerHtml: "" }
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    setLayoutAlert(null);
    if (layoutScope === "GLOBAL") {
      setDraftLayout(layouts.globalLayout || { headerHtml: "", footerHtml: "" });
    } else {
      setDraftLayout(layouts.categoryLayouts?.[layoutScope] || { headerHtml: "", footerHtml: "" });
    }
  }, [layoutScope, layouts]);

  const handleSaveLayout = async (override?: GlobalEmailLayout) => {
    const payload = override || draftLayout;
    setSavingLayout(true);
    setLayoutAlert(null);
    try {
      const saved = await emailTemplatesApi.saveLayout(layoutScope, payload);
      setLayouts((prev) => {
        if (layoutScope === "GLOBAL") {
          return { ...prev, globalLayout: saved };
        }
        return {
          ...prev,
          categoryLayouts: {
            ...prev.categoryLayouts,
            [layoutScope]: saved,
          },
        };
      });
      setLayoutAlert(
        layoutScope === "GLOBAL"
          ? "Global Header & Footer updated for all inheriting categories and templates."
          : `${layoutScope} category header & footer saved.`
      );
      await loadAll();
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to save email layout.");
    } finally {
      setSavingLayout(false);
    }
  };

  const openCreateModal = () => {
    setEditingTemplate(null);
    setEditorTab("code");
    setFormKey("");
    setFormCategory(categoryTab === "ALL" ? "MANUAL" : categoryTab);
    setFormSenderEmail(categoryTab === "SUPPORT" ? "support@webliix.com" : categoryTab === "MANUAL" ? "contact@webliix.com" : "noreply@webliix.com");
    setFormSenderName("Webliix Team");
    setFormSubject("{{SUBJECT}}");
    setFormDescription("");
    setFormSampleVars("{{NAME}}, {{EMAIL}}, {{SUBJECT}}, {{MESSAGE}}, {{CTA_TEXT}}, {{CTA_URL}}");
    setFormHtmlContent(
      `<div style="padding: 32px; background-color: #ffffff; color: #1e293b;">\n  <h2 style="margin: 0 0 14px 0; color: #0f172a;">{{TITLE}}</h2>\n  <p style="margin: 0 0 16px 0; font-size: 14px; color: #475569;">Hello <strong>{{NAME}}</strong>,</p>\n  <div style="font-size: 14px; line-height: 1.7; color: #334155; white-space: pre-wrap;">{{MESSAGE}}</div>\n</div>`
    );
    setFormPlainText("");
    setFormHeaderHtml("");
    setFormFooterHtml("");
    setEditorOpen(true);
  };

  const openEditModal = (tmpl: EmailTemplateItem) => {
    setEditingTemplate(tmpl);
    setEditorTab("code");
    setFormKey(tmpl.templateKey);
    setFormCategory((tmpl.category as EmailCategory) || "AUTOMATED");
    setFormSenderEmail(tmpl.senderEmail || "noreply@webliix.com");
    setFormSenderName(tmpl.senderName || "Webliix Team");
    setFormSubject(tmpl.subject);
    setFormDescription(tmpl.description || "");
    setFormSampleVars(tmpl.sampleVariables || "");
    setFormHtmlContent(tmpl.htmlContent);
    setFormPlainText(tmpl.plainTextContent || "");
    setFormHeaderHtml(tmpl.headerHtml || "");
    setFormFooterHtml(tmpl.footerHtml || "");
    setEditorPreviewHtml("");
    setEditorOpen(true);
  };

  const handleSwitchEditorTab = async (tab: "code" | "preview") => {
    setEditorTab(tab);
    if (tab === "preview" && editingTemplate) {
      try {
        const rendered = await emailTemplatesApi.preview(editingTemplate.id, formHtmlContent);
        setEditorPreviewHtml(rendered || formHtmlContent);
      } catch {
        setEditorPreviewHtml(formHtmlContent);
      }
    } else if (tab === "preview") {
      const catLayout = layouts.categoryLayouts?.[formCategory];
      const hdr = formHeaderHtml.trim() || catLayout?.headerHtml?.trim() || layouts.globalLayout.headerHtml || "";
      const ftr = formFooterHtml.trim() || catLayout?.footerHtml?.trim() || layouts.globalLayout.footerHtml || "";
      setEditorPreviewHtml(`${hdr}\n${formHtmlContent}\n${ftr}`);
    }
  };

  const insertVariableToken = (token: string) => {
    const el = htmlEditorRef.current;
    if (!el) {
      setFormHtmlContent((prev) => `${prev}${token}`);
      return;
    }
    const start = el.selectionStart ?? formHtmlContent.length;
    const end = el.selectionEnd ?? formHtmlContent.length;
    const next = formHtmlContent.slice(0, start) + token + formHtmlContent.slice(end);
    setFormHtmlContent(next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    }, 30);
  };

  const handleSaveTemplate = async () => {
    if (!formSubject.trim() || !formHtmlContent.trim()) return;
    if (!editingTemplate && !formKey.trim()) return;

    setSavingTemplate(true);
    try {
      const payload = {
        templateKey: editingTemplate ? undefined : formKey.trim(),
        category: formCategory,
        subject: formSubject.trim(),
        htmlContent: formHtmlContent,
        plainTextContent: formPlainText,
        description: formDescription,
        sampleVariables: formSampleVars,
        senderEmail: formSenderEmail.trim() || "noreply@webliix.com",
        senderName: formSenderName.trim() || "Webliix Team",
        headerHtml: formHeaderHtml.trim() ? formHeaderHtml : "",
        footerHtml: formFooterHtml.trim() ? formFooterHtml : "",
        isActive: editingTemplate ? editingTemplate.isActive : true,
      };
      const saved = editingTemplate
        ? await emailTemplatesApi.update(editingTemplate.id, payload)
        : await emailTemplatesApi.create(payload);

      setTemplates((prev) =>
        editingTemplate
          ? prev.map((t) => (t.id === saved.id ? saved : t))
          : [...prev, saved]
      );
      setEditorOpen(false);
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to save email template.");
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleToggle = async (tmpl: EmailTemplateItem) => {
    try {
      const updated = await emailTemplatesApi.toggle(tmpl.id);
      setTemplates((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to toggle template.");
    }
  };

  const handlePreview = async (tmpl: EmailTemplateItem) => {
    setPreviewSubject(tmpl.subject);
    try {
      const rendered = await emailTemplatesApi.preview(tmpl.id);
      setPreviewHtml(rendered || tmpl.htmlContent);
    } catch {
      setPreviewHtml(tmpl.htmlContent);
    }
    setPreviewModalOpen(true);
  };

  const handleReset = async (tmpl: EmailTemplateItem) => {
    if (!window.confirm(`Reset template "${tmpl.templateKey}" to default HTML and inherit category/global header & footer?`)) {
      return;
    }
    try {
      const reset = await emailTemplatesApi.reset(tmpl.id);
      setTemplates((prev) => prev.map((t) => (t.id === reset.id ? reset : t)));
    } catch (err: any) {
      alert(err?.response?.data?.message || "Reset is only available for built-in system templates.");
    }
  };

  const handleSendTest = async () => {
    if (!testTarget || !testEmail.trim()) return;
    setSendingTest(true);
    setTestAlert(null);
    try {
      const res = await emailTemplatesApi.testSend(testTarget.id, { recipientEmail: testEmail.trim() });
      setTestAlert({
        success: Boolean(res?.success),
        message: res?.success
          ? `Test email dispatched via ${testTarget.senderEmail || "noreply@webliix.com"} to ${testEmail}!`
          : res?.message || "Failed to send test email.",
      });
    } catch (err: any) {
      setTestAlert({
        success: false,
        message: err?.response?.data?.message || "Failed to send test email.",
      });
    } finally {
      setSendingTest(false);
    }
  };

  const counts = useMemo(() => {
    const c: Record<string, number> = { ALL: templates.length, AUTOMATED: 0, SUPPORT: 0, MANUAL: 0, NOTIFICATION: 0 };
    templates.forEach((t) => {
      const cat = t.category || "AUTOMATED";
      c[cat] = (c[cat] || 0) + 1;
    });
    return c;
  }, [templates]);

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return templates.filter((t) => {
      if (categoryTab !== "ALL" && (t.category || "AUTOMATED") !== categoryTab) return false;
      if (!q) return true;
      return (
        t.templateKey.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        (t.description || "").toLowerCase().includes(q) ||
        (t.senderEmail || "").toLowerCase().includes(q) ||
        (t.sampleVariables || "").toLowerCase().includes(q)
      );
    });
  }, [templates, categoryTab, search]);

  const parsedVariables = useMemo(() => {
    const fromTemplate = (formSampleVars || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    return Array.from(new Set([...fromTemplate, ...COMMON_VARIABLES]));
  }, [formSampleVars]);

  const isCategoryInheriting =
    layoutScope !== "GLOBAL" && !draftLayout.headerHtml?.trim() && !draftLayout.footerHtml?.trim();

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {/* ===================================================================== */}
      {/* 1. HEADER & FOOTER BRAND LAYOUTS (GLOBAL + PER CATEGORY)              */}
      {/* ===================================================================== */}
      <Card variant="outlined" sx={{ borderRadius: 2 }}>
        <CardContent sx={{ p: 3.5 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 2, mb: 2 }}>
            <Box>
              <Typography variant="h6" fontWeight="bold" color="text.primary">
                Email Headers &amp; Footers by Category
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Configure your Global fallback layout or set distinct Headers &amp; Footers per email category (Automated, Support, Manual, Notification).
              </Typography>
            </Box>
            <Box sx={{ display: "flex", gap: 1 }}>
              {layoutScope !== "GLOBAL" && !isCategoryInheriting && (
                <Button
                  variant="outlined"
                  color="warning"
                  onClick={() => handleSaveLayout({ headerHtml: "", footerHtml: "" })}
                  disabled={savingLayout}
                  sx={{ fontWeight: 700 }}
                >
                  Inherit Global Layout
                </Button>
              )}
              <Button
                variant="contained"
                color="primary"
                onClick={() => handleSaveLayout()}
                disabled={savingLayout}
                startIcon={savingLayout ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
                sx={{ fontWeight: 700 }}
              >
                {savingLayout ? "Saving..." : `Save ${layoutScope} Layout`}
              </Button>
            </Box>
          </Box>

          {/* Layout Scope Switcher */}
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 2.5 }}>
            <Chip
              label="GLOBAL (Default Fallback)"
              onClick={() => setLayoutScope("GLOBAL")}
              color={layoutScope === "GLOBAL" ? "primary" : "default"}
              variant={layoutScope === "GLOBAL" ? "filled" : "outlined"}
              sx={{ fontWeight: 700, cursor: "pointer" }}
            />
            {EMAIL_CATEGORIES.map((cat) => {
              const hasOverride = Boolean(
                layouts.categoryLayouts?.[cat.value]?.headerHtml?.trim() ||
                  layouts.categoryLayouts?.[cat.value]?.footerHtml?.trim()
              );
              return (
                <Chip
                  key={cat.value}
                  label={`${cat.label}${hasOverride ? " (Custom)" : " (Inherits Global)"}`}
                  onClick={() => setLayoutScope(cat.value)}
                  color={layoutScope === cat.value ? CATEGORY_COLOR_MAP[cat.value] : "default"}
                  variant={layoutScope === cat.value ? "filled" : "outlined"}
                  sx={{ fontWeight: 700, cursor: "pointer" }}
                />
              );
            })}
          </Box>

          {layoutAlert && (
            <Alert severity="success" sx={{ mb: 2, fontWeight: 600 }}>
              {layoutAlert}
            </Alert>
          )}

          {layoutScope !== "GLOBAL" && isCategoryInheriting && (
            <Alert severity="info" sx={{ mb: 2 }}>
              <strong>{layoutScope}</strong> currently inherits the <strong>Global Layout</strong>. Enter custom HTML below only if you want emails in the <strong>{layoutScope}</strong> category to use a different header or footer.
            </Alert>
          )}

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2.5 }}>
            <TextField
              fullWidth
              multiline
              rows={6}
              label={`${layoutScope} Header HTML`}
              value={draftLayout.headerHtml}
              onChange={(e) => setDraftLayout((prev) => ({ ...prev, headerHtml: e.target.value }))}
              placeholder={layoutScope === "GLOBAL" ? "<!-- Global Header HTML -->" : "Leave blank to inherit Global Header"}
              sx={{ "& .MuiInputBase-input": { fontFamily: "monospace", fontSize: "0.8rem" } }}
            />
            <TextField
              fullWidth
              multiline
              rows={6}
              label={`${layoutScope} Footer HTML`}
              value={draftLayout.footerHtml}
              onChange={(e) => setDraftLayout((prev) => ({ ...prev, footerHtml: e.target.value }))}
              placeholder={layoutScope === "GLOBAL" ? "<!-- Global Footer HTML -->" : "Leave blank to inherit Global Footer"}
              sx={{ "& .MuiInputBase-input": { fontFamily: "monospace", fontSize: "0.8rem" } }}
            />
          </Box>
        </CardContent>
      </Card>

      {/* ===================================================================== */}
      {/* 2. CATEGORIZED MASTER EMAIL TEMPLATES LIST                            */}
      {/* ===================================================================== */}
      <Card variant="outlined" sx={{ borderRadius: 2 }}>
        <CardContent sx={{ p: 3.5 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2, mb: 2 }}>
            <Box>
              <Typography variant="h6" fontWeight="bold" color="text.primary">
                All Email Templates ({templates.length})
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Every automated, support, manual campaign, and notification email in Webliix Hub uses these editable database templates.
              </Typography>
            </Box>
            <Box sx={{ display: "flex", gap: 1.5, alignItems: "center", flexWrap: "wrap" }}>
              <TextField
                size="small"
                placeholder="Search key, subject, variable..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                sx={{ width: 250 }}
              />
              <Tooltip title="Reload Templates">
                <IconButton onClick={loadAll} size="small">
                  <RefreshIcon />
                </IconButton>
              </Tooltip>
              <Button variant="contained" startIcon={<AddIcon />} onClick={openCreateModal} sx={{ fontWeight: 700 }}>
                New Template
              </Button>
            </Box>
          </Box>

          <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 2.5 }}>
            <Tabs
              value={categoryTab}
              onChange={(_, val) => setCategoryTab(val)}
              variant="scrollable"
              scrollButtons="auto"
            >
              <Tab value="ALL" label={`All (${counts.ALL || 0})`} sx={{ fontWeight: 700 }} />
              {EMAIL_CATEGORIES.map((cat) => (
                <Tab
                  key={cat.value}
                  value={cat.value}
                  label={`${cat.label} (${counts[cat.value] || 0})`}
                  sx={{ fontWeight: 700 }}
                />
              ))}
            </Tabs>
          </Box>

          {loading ? (
            <Box sx={{ py: 6, textAlign: "center" }}>
              <CircularProgress size={32} />
            </Box>
          ) : filteredTemplates.length === 0 ? (
            <Alert severity="info">No email templates match this category or search query.</Alert>
          ) : (
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
              <Table size="small">
                <TableHead sx={{ bgcolor: "action.hover" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Template Key &amp; Category</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Sender</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Subject &amp; Variables</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Layout</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Active</TableCell>
                    <TableCell sx={{ fontWeight: 700, textAlign: "right" }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredTemplates.map((tmpl) => {
                    const cat = (tmpl.category as EmailCategory) || "AUTOMATED";
                    const hasCustomLayout = Boolean(tmpl.headerHtml?.trim() || tmpl.footerHtml?.trim());
                    return (
                      <TableRow key={tmpl.id} hover>
                        <TableCell>
                          <Box sx={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 0.5 }}>
                            <Chip label={tmpl.templateKey} size="small" variant="outlined" color="primary" sx={{ fontWeight: 700, fontFamily: "monospace" }} />
                            <Chip
                              label={cat}
                              size="small"
                              color={CATEGORY_COLOR_MAP[cat] || "default"}
                              sx={{ fontWeight: 700, fontSize: "0.68rem", height: 20 }}
                            />
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="caption" fontWeight={700} display="block">
                            {tmpl.senderName || "Webliix Team"}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ fontFamily: "monospace" }}>
                            {tmpl.senderEmail || "noreply@webliix.com"}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ maxWidth: 320 }}>
                          <Typography variant="body2" fontWeight={600}>
                            {tmpl.subject}
                          </Typography>
                          {tmpl.description && (
                            <Typography variant="caption" color="text.secondary" display="block">
                              {tmpl.description}
                            </Typography>
                          )}
                          {tmpl.sampleVariables && (
                            <Typography variant="caption" color="primary.main" sx={{ fontFamily: "monospace", display: "block", mt: 0.25 }}>
                              {tmpl.sampleVariables}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={hasCustomLayout ? "Custom Override" : `Inherits ${cat}`}
                            size="small"
                            variant="outlined"
                            color={hasCustomLayout ? "warning" : "default"}
                            sx={{ fontSize: "0.7rem", fontWeight: 600 }}
                          />
                        </TableCell>
                        <TableCell>
                          <Switch size="small" checked={Boolean(tmpl.isActive)} onChange={() => handleToggle(tmpl)} color="primary" />
                        </TableCell>
                        <TableCell sx={{ textAlign: "right", whiteSpace: "nowrap" }}>
                          <Tooltip title="Edit Template">
                            <IconButton size="small" color="primary" onClick={() => openEditModal(tmpl)}>
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Preview Rendered Email">
                            <IconButton size="small" color="info" onClick={() => handlePreview(tmpl)}>
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Send Test Email">
                            <IconButton
                              size="small"
                              color="success"
                              onClick={() => {
                                setTestTarget(tmpl);
                                setTestEmail("");
                                setTestAlert(null);
                                setTestModalOpen(true);
                              }}
                            >
                              <SendIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Reset Default Template">
                            <IconButton size="small" color="warning" onClick={() => handleReset(tmpl)}>
                              <RestartAltIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* ===================================================================== */}
      {/* CREATE / EDIT TEMPLATE MODAL                                          */}
      {/* ===================================================================== */}
      <Dialog open={editorOpen} onClose={() => !savingTemplate && setEditorOpen(false)} maxWidth="lg" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>
          {editingTemplate ? `Edit Email Template — ${editingTemplate.templateKey}` : "Create Custom Email Template"}
        </DialogTitle>
        <DialogContent dividers sx={{ display: "flex", flexDirection: "column", gap: 2.25 }}>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
            <TextField
              fullWidth
              size="small"
              label="Template Key (Slug)"
              required
              disabled={Boolean(editingTemplate)}
              value={formKey}
              onChange={(e) => setFormKey(e.target.value)}
              placeholder="e.g. proposal-follow-up"
              helperText={editingTemplate ? "System template identifier cannot be renamed" : "Lowercase letters, numbers, and hyphens only"}
            />

            <FormControl fullWidth size="small">
              <InputLabel>Email Category</InputLabel>
              <Select
                value={formCategory}
                label="Email Category"
                onChange={(e) => setFormCategory(e.target.value as EmailCategory)}
              >
                {EMAIL_CATEGORIES.map((cat) => (
                  <MenuItem key={cat.value} value={cat.value}>
                    {cat.label} ({cat.value})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              fullWidth
              size="small"
              label="Sender Email Address"
              value={formSenderEmail}
              onChange={(e) => setFormSenderEmail(e.target.value)}
              placeholder="noreply@webliix.com / support@webliix.com / contact@webliix.com"
            />

            <TextField
              fullWidth
              size="small"
              label="Sender Display Name"
              value={formSenderName}
              onChange={(e) => setFormSenderName(e.target.value)}
              placeholder="Webliix Team / Webliix Support / Webliix Billing"
            />
          </Box>

          <TextField
            fullWidth
            required
            size="small"
            label="Email Subject Line (supports {{VARIABLES}})"
            value={formSubject}
            onChange={(e) => setFormSubject(e.target.value)}
          />

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
            <TextField
              fullWidth
              size="small"
              label="Purpose / Trigger Description"
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
            />
            <TextField
              fullWidth
              size="small"
              label="Documented Dynamic Variables"
              value={formSampleVars}
              onChange={(e) => setFormSampleVars(e.target.value)}
              placeholder="{{NAME}}, {{INVOICE_NUMBER}}, {{AMOUNT}}"
            />
          </Box>

          {/* Clickable Variables Palette */}
          <Box sx={{ p: 1.5, bgcolor: "action.hover", borderRadius: 1.5 }}>
            <Typography variant="caption" fontWeight={700} color="text.secondary" display="block" sx={{ mb: 1 }}>
              Click any variable to insert at cursor inside HTML body:
            </Typography>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
              {parsedVariables.map((token) => (
                <Chip
                  key={token}
                  label={token}
                  size="small"
                  onClick={() => insertVariableToken(token)}
                  sx={{ fontFamily: "monospace", fontWeight: 700, cursor: "pointer" }}
                />
              ))}
            </Box>
          </Box>

          <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
            <Tabs value={editorTab} onChange={(_, v) => handleSwitchEditorTab(v)}>
              <Tab value="code" label="HTML Body & Formatting" sx={{ fontWeight: 700 }} />
              <Tab value="preview" label="Live Rendered Preview (with Header & Footer)" sx={{ fontWeight: 700 }} />
            </Tabs>
          </Box>

          {editorTab === "code" ? (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <TextField
                inputRef={htmlEditorRef}
                fullWidth
                required
                multiline
                rows={12}
                label="HTML Body Content"
                value={formHtmlContent}
                onChange={(e) => setFormHtmlContent(e.target.value)}
                sx={{ "& .MuiInputBase-input": { fontFamily: "monospace", fontSize: "0.8125rem" } }}
              />
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Plain Text Fallback (Optional)"
                value={formPlainText}
                onChange={(e) => setFormPlainText(e.target.value)}
              />
            </Box>
          ) : (
            <Box
              sx={{
                p: 2.5,
                minHeight: 360,
                bgcolor: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: 1.5,
              }}
              dangerouslySetInnerHTML={{ __html: editorPreviewHtml || formHtmlContent }}
            />
          )}

          <Accordion variant="outlined" sx={{ borderRadius: 1.5 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="subtitle2" fontWeight={700}>
                Template-Specific Header &amp; Footer Override (Optional)
              </Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  Leave blank to automatically inherit the <strong>{formCategory}</strong> category layout (or Global fallback).
                </Typography>
                {(formHeaderHtml.trim() || formFooterHtml.trim()) && (
                  <Button
                    size="small"
                    color="warning"
                    onClick={() => {
                      setFormHeaderHtml("");
                      setFormFooterHtml("");
                    }}
                  >
                    Clear Overrides (Inherit Layout)
                  </Button>
                )}
              </Box>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Custom Header HTML Override"
                value={formHeaderHtml}
                onChange={(e) => setFormHeaderHtml(e.target.value)}
                sx={{ "& .MuiInputBase-input": { fontFamily: "monospace", fontSize: "0.8rem" } }}
              />
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Custom Footer HTML Override"
                value={formFooterHtml}
                onChange={(e) => setFormFooterHtml(e.target.value)}
                sx={{ "& .MuiInputBase-input": { fontFamily: "monospace", fontSize: "0.8rem" } }}
              />
            </AccordionDetails>
          </Accordion>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setEditorOpen(false)} disabled={savingTemplate} sx={{ fontWeight: 700 }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveTemplate}
            disabled={savingTemplate || !formSubject.trim() || !formHtmlContent.trim() || (!editingTemplate && !formKey.trim())}
            startIcon={savingTemplate ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
            sx={{ fontWeight: 700 }}
          >
            {savingTemplate ? "Saving..." : editingTemplate ? "Save Template" : "Create Template"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* PREVIEW MODAL */}
      <Dialog open={previewModalOpen} onClose={() => setPreviewModalOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Preview: {previewSubject}</DialogTitle>
        <DialogContent dividers sx={{ p: 0 }}>
          <Box sx={{ p: 3, minHeight: 400, bgcolor: "#ffffff" }} dangerouslySetInnerHTML={{ __html: previewHtml }} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setPreviewModalOpen(false)} sx={{ fontWeight: 700 }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* TEST SEND MODAL */}
      <Dialog open={testModalOpen} onClose={() => !sendingTest && setTestModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>
          Send Test Email — {testTarget?.templateKey}
        </DialogTitle>
        <DialogContent dividers sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Uses the exact rendered DB template, category/global header &amp; footer, and sender ({testTarget?.senderEmail || "noreply@webliix.com"}) with sample variables.
          </Typography>
          {testAlert && <Alert severity={testAlert.success ? "success" : "error"}>{testAlert.message}</Alert>}
          <TextField
            fullWidth
            required
            type="email"
            label="Recipient Email"
            placeholder="you@webliix.com"
            value={testEmail}
            onChange={(e) => setTestEmail(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setTestModalOpen(false)} disabled={sendingTest}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="success"
            onClick={handleSendTest}
            disabled={sendingTest || !testEmail.trim()}
            startIcon={sendingTest ? <CircularProgress size={16} color="inherit" /> : <SendIcon />}
          >
            {sendingTest ? "Sending..." : "Send Test Email"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
