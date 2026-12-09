import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Switch from "@mui/material/Switch";
import FormControlLabel from "@mui/material/FormControlLabel";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import Divider from "@mui/material/Divider";
import Slider from "@mui/material/Slider";
import Chip from "@mui/material/Chip";
import SaveIcon from "@mui/icons-material/Save";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import ViewCarouselOutlinedIcon from "@mui/icons-material/ViewCarouselOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { http } from "@/shared/services/http";
import { tokens } from "@/theme/tokens";

export interface HeroSolutionTab {
  key: string;
  label: string;
  kicker: string;
  title: string;
  stack: string[];
  progress: number;
  stat: string;
  statLabel: string;
}

export interface HeroConfig {
  eyebrowText: string;
  headlinePrimary: string;
  headlineHighlight: string;
  enableRotatingPhrases: boolean;
  rotatingPhrases: string[];
  subheadline: string;
  proofItems: string[];
  primaryCtaText: string;
  primaryCtaUrl: string;
  primaryCtaVisible: boolean;
  secondaryCtaText: string;
  secondaryCtaUrl: string;
  secondaryCtaVisible: boolean;
  showSolutionStudio: boolean;
  solutionCardEyebrow: string;
  solutionCardTitle: string;
  solutionCardStatusLabel: string;
  teamBadgeTitle: string;
  teamBadgeSubtitle: string;
  solutionTabs: HeroSolutionTab[];
  showBottomTicker: boolean;
  bottomBarLabel: string;
  bottomBarTags: string[];
  ownershipText: string;
  layout: "split" | "centered";
  textAlign: "left" | "center";
  headlineSize: "compact" | "standard" | "display";
  minHeight: "screen" | "relaxed" | "compact";
  backgroundType: "theme" | "solid" | "image";
  backgroundColor: string;
  accentColor: string;
  textColor: string;
  mutedTextColor: string;
  backgroundImageUrl: string;
  backgroundImageAlt: string;
  backgroundPosition: "center" | "top" | "bottom";
  backgroundOverlayColor: string;
  backgroundOverlayOpacity: number;
  showGridPattern: boolean;
}

const DEFAULT_HERO_CONFIG: HeroConfig = {
  eyebrowText: "Your technology partner, from idea to launch",
  headlinePrimary: "Your idea. Expertly built.",
  headlineHighlight: "Ready to grow.",
  enableRotatingPhrases: false,
  rotatingPhrases: ["Business Websites", "Shopify Stores", "Custom Web Apps", "Mobile Apps"],
  subheadline:
    "We design and build websites, apps, and digital experiences with care. From the first sketch to continuous support, we make the process clear, dependable, and enjoyable.",
  proofItems: ["Free discovery call", "Clear scope and pricing", "Friendly expert support"],
  primaryCtaText: "Discuss your project",
  primaryCtaUrl: "/contact",
  primaryCtaVisible: true,
  secondaryCtaText: "See what we build",
  secondaryCtaUrl: "/portfolio",
  secondaryCtaVisible: true,
  showSolutionStudio: true,
  solutionCardEyebrow: "Solution Studio",
  solutionCardTitle: "How can we help you?",
  solutionCardStatusLabel: "Online",
  teamBadgeTitle: "One expert team",
  teamBadgeSubtitle: "With you from start to finish",
  solutionTabs: [
    {
      key: "product",
      label: "New product",
      kicker: "Web & mobile products",
      title: "Bring a new digital product to life.",
      stack: ["Product strategy", "UX design", "Development"],
      progress: 84,
      stat: "24h",
      statLabel: "to hear from our team",
    },
    {
      key: "commerce",
      label: "Online store",
      kicker: "E-commerce experiences",
      title: "Create a store customers enjoy using.",
      stack: ["Store design", "Shopify", "Payments"],
      progress: 92,
      stat: "100%",
      statLabel: "focused on your goals",
    },
    {
      key: "scale",
      label: "Improve existing",
      kicker: "Website & software upgrades",
      title: "Make your current platform work better.",
      stack: ["UX audit", "Performance", "Conversion"],
      progress: 78,
      stat: "3x",
      statLabel: "faster page loads",
    },
  ],
  showBottomTicker: true,
  bottomBarLabel: "Digital experiences for:",
  bottomBarTags: ["STARTUPS", "COMMERCE", "SERVICE BRANDS", "OPERATIONS"],
  ownershipText: "100% Code & Domain Ownership",
  layout: "split",
  textAlign: "left",
  headlineSize: "standard",
  minHeight: "screen",
  backgroundType: "theme",
  backgroundColor: "",
  accentColor: "",
  textColor: "",
  mutedTextColor: "",
  backgroundImageUrl: "",
  backgroundImageAlt: "Webliix homepage hero backdrop",
  backgroundPosition: "center",
  backgroundOverlayColor: "#07111F",
  backgroundOverlayOpacity: 65,
  showGridPattern: true,
};

export function HeroSectionManager() {
  const [hero, setHero] = useState<HeroConfig>(DEFAULT_HERO_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    let mounted = true;
    const loadHeroConfig = async () => {
      setLoading(true);
      try {
        // 1. Primary CRM endpoint
        const res = await http.get("/api/v1/settings/hero", { _silentErrors: true } as any);
        if (mounted && res.data?.data) {
          setHero({ ...DEFAULT_HERO_CONFIG, ...res.data.data });
          return;
        }
      } catch {
        // Fallback if backend route is rolling out or unavailable
      }

      try {
        // 2. Public hero endpoint fallback
        const pubRes = await http.get("/api/v1/public/hero", { _silentErrors: true } as any);
        if (mounted && pubRes.data?.data) {
          setHero({ ...DEFAULT_HERO_CONFIG, ...pubRes.data.data });
          return;
        }
      } catch {
        // Continue to System Settings key fallback
      }

      try {
        // 3. Generic SystemSetting list fallback (`public.homepage.hero`)
        const listRes = await http.get("/api/v1/settings", { _silentErrors: true } as any);
        const list = Array.isArray(listRes.data) ? listRes.data : listRes.data?.data || [];
        const entry = list.find((s: any) => (s.settingKey || s.key) === "public.homepage.hero");
        const rawJson = entry?.settingValue ?? entry?.value;
        if (mounted && rawJson) {
          const parsed = typeof rawJson === "string" ? JSON.parse(rawJson) : rawJson;
          if (parsed && typeof parsed === "object") {
            setHero({ ...DEFAULT_HERO_CONFIG, ...parsed });
            return;
          }
        }
      } catch {
        // Graceful fallback to defaults when no custom config exists yet
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadHeroConfig().finally(() => {
      if (mounted) setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const persistViaSystemSettingFallback = async (payload: HeroConfig): Promise<HeroConfig> => {
    await http.post("/api/v1/settings", {
      settingKey: "public.homepage.hero",
      settingValue: JSON.stringify(payload),
      settingGroup: "WEBSITE",
      dataType: "JSON",
      description: "Configurable public homepage hero section script, design, CTA and background",
      editable: true,
    });
    return payload;
  };

  const handleSave = async () => {
    setSaving(true);
    setStatus(null);
    try {
      const res = await http.put("/api/v1/settings/hero", hero, { _silentErrors: true } as any);
      if (res.data?.data) {
        setHero({ ...DEFAULT_HERO_CONFIG, ...res.data.data });
      }
      setStatus({ type: "success", text: "Public homepage hero section saved and live on webliix.com!" });
    } catch (primaryErr: any) {
      if (primaryErr?.code === 404 || primaryErr?.status === 404 || /not found/i.test(primaryErr?.message || "")) {
        try {
          const saved = await persistViaSystemSettingFallback(hero);
          setHero({ ...DEFAULT_HERO_CONFIG, ...saved });
          setStatus({ type: "success", text: "Public homepage hero section saved to system settings!" });
          return;
        } catch (fallbackErr: any) {
          setStatus({ type: "error", text: fallbackErr?.message || "Failed to save hero configuration." });
          return;
        }
      }
      setStatus({ type: "error", text: primaryErr?.message || "Failed to save hero configuration." });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setSaving(true);
    setStatus(null);
    try {
      const res = await http.post("/api/v1/settings/hero/reset", {}, { _silentErrors: true } as any);
      if (res.data?.data) {
        setHero({ ...DEFAULT_HERO_CONFIG, ...res.data.data });
      } else {
        setHero(DEFAULT_HERO_CONFIG);
      }
      setStatus({ type: "success", text: "Hero section reset to default Webliix settings." });
    } catch (primaryErr: any) {
      if (primaryErr?.code === 404 || primaryErr?.status === 404 || /not found/i.test(primaryErr?.message || "")) {
        try {
          await persistViaSystemSettingFallback(DEFAULT_HERO_CONFIG);
          setHero(DEFAULT_HERO_CONFIG);
          setStatus({ type: "success", text: "Hero section reset to default Webliix settings." });
          return;
        } catch (fallbackErr: any) {
          setStatus({ type: "error", text: fallbackErr?.message || "Failed to reset hero configuration." });
          return;
        }
      }
      setStatus({ type: "error", text: primaryErr?.message || "Failed to reset hero configuration." });
    } finally {
      setSaving(false);
    }
  };

  const handleBackgroundUpload = async (file?: File | null) => {
    if (!file) return;
    setUploadingImage(true);
    setStatus(null);
    const buildFormData = () => {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("altText", hero.backgroundImageAlt || "Homepage hero background");
      return fd;
    };

    try {
      const res = await http.post("/api/v1/settings/hero/upload-image", buildFormData(), {
        headers: { "Content-Type": "multipart/form-data" },
        _silentErrors: true,
      } as any);
      const url = res.data?.data?.secureUrl || res.data?.data?.url;
      if (url) {
        setHero((prev) => ({
          ...prev,
          backgroundType: "image",
          backgroundImageUrl: url,
        }));
        setStatus({ type: "success", text: "Background image uploaded. Click Save Hero Changes to publish." });
      }
    } catch (primaryErr: any) {
      try {
        const mediaFd = buildFormData();
        mediaFd.append("folder", "hero");
        const fallbackRes = await http.post("/api/v1/blogs/media/upload", mediaFd, {
          headers: { "Content-Type": "multipart/form-data" },
          _silentErrors: true,
        } as any);
        const url = fallbackRes.data?.data?.secureUrl || fallbackRes.data?.data?.url;
        if (url) {
          setHero((prev) => ({
            ...prev,
            backgroundType: "image",
            backgroundImageUrl: url,
          }));
          setStatus({ type: "success", text: "Background image uploaded. Click Save Hero Changes to publish." });
          return;
        }
      } catch {
        // Fallback to general storage upload
      }

      try {
        const storageFd = new FormData();
        storageFd.append("file", file);
        const stRes = await http.post("/api/v1/storage/upload?module=HERO", storageFd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        const url = stRes.data?.url || stRes.data?.data?.url;
        if (url) {
          setHero((prev) => ({
            ...prev,
            backgroundType: "image",
            backgroundImageUrl: url,
          }));
          setStatus({ type: "success", text: "Background image uploaded. Click Save Hero Changes to publish." });
          return;
        }
      } catch (err: any) {
        setStatus({ type: "error", text: err?.message || primaryErr?.message || "Failed to upload background image." });
      }
    } finally {
      setUploadingImage(false);
    }
  };

  const updateSolutionTab = (idx: number, patch: Partial<HeroSolutionTab>) => {
    setHero((prev) => {
      const next = [...(prev.solutionTabs || [])];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, solutionTabs: next };
    });
  };

  if (loading) {
    return (
      <Card variant="outlined" sx={{ borderRadius: 2 }}>
        <CardContent sx={{ py: 6, textAlign: "center" }}>
          <CircularProgress size={30} />
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
            Loading public hero section studio...
          </Typography>
        </CardContent>
      </Card>
    );
  }

  const previewBg =
    hero.backgroundType === "solid" && hero.backgroundColor
      ? hero.backgroundColor
      : "#07111F";
  const previewAccent = hero.accentColor || "#38BDF8";
  const previewText = hero.textColor || "#F8FAFC";
  const previewMuted = hero.mutedTextColor || "#94A3B8";

  return (
    <Box sx={{ display: "grid", gap: 3 }}>
      {status && (
        <Alert severity={status.type} onClose={() => setStatus(null)}>
          {status.text}
        </Alert>
      )}

      {/* Top Action Header + Live Preview */}
      <Card variant="outlined" sx={{ borderRadius: 2 }}>
        <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2, mb: 2.5 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <ViewCarouselOutlinedIcon color="primary" />
              <Box>
                <Typography variant="h6" fontWeight={700}>
                  Public Website Hero Section CMS
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Customize homepage hero script, layout, colors, CTAs, background image &amp; Solution Studio card directly from CRM.
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
              <Button variant="outlined" startIcon={<RestartAltIcon />} onClick={handleReset} disabled={saving}>
                Reset Defaults
              </Button>
              <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSave} disabled={saving} sx={{ fontWeight: 700 }}>
                {saving ? "Saving..." : "Save Hero Changes"}
              </Button>
            </Box>
          </Box>

          {/* Live Hero Mini-Preview (Solid-layer safe, zero gradients) */}
          <Box
            sx={{
              position: "relative",
              borderRadius: "10px",
              overflow: "hidden",
              border: `1px solid ${tokens.colors.secondary[300]}`,
              backgroundColor: previewBg,
              p: { xs: 2.5, md: 4 },
              minHeight: 240,
              display: "grid",
              gridTemplateColumns:
                hero.layout === "split" && hero.showSolutionStudio ? { xs: "1fr", md: "1.2fr 0.8fr" } : "1fr",
              gap: 3,
              alignItems: "center",
            }}
          >
            {hero.backgroundType === "image" && hero.backgroundImageUrl && (
              <>
                <Box
                  component="img"
                  src={hero.backgroundImageUrl}
                  alt={hero.backgroundImageAlt || "Hero Background"}
                  sx={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: hero.backgroundPosition || "center",
                    zIndex: 0,
                  }}
                />
                <Box
                  sx={{
                    position: "absolute",
                    inset: 0,
                    backgroundColor: hero.backgroundOverlayColor || "#07111F",
                    opacity: (hero.backgroundOverlayOpacity ?? 65) / 100,
                    zIndex: 1,
                  }}
                />
              </>
            )}

            <Box
              sx={{
                position: "relative",
                zIndex: 2,
                textAlign: hero.layout === "centered" || hero.textAlign === "center" ? "center" : "left",
              }}
            >
              <Chip
                label={hero.eyebrowText}
                size="small"
                sx={{
                  mb: 1.5,
                  bgcolor: "rgba(255,255,255,0.08)",
                  color: previewMuted,
                  border: `1px solid ${previewAccent}`,
                  fontWeight: 600,
                }}
              />
              <Typography
                variant="h4"
                fontWeight={800}
                sx={{
                  color: previewText,
                  lineHeight: 1.15,
                  mb: 1.5,
                  fontSize: hero.headlineSize === "display" ? "2rem" : hero.headlineSize === "compact" ? "1.4rem" : "1.75rem",
                }}
              >
                {hero.headlinePrimary}{" "}
                <Box component="span" sx={{ color: previewAccent }}>
                  {hero.enableRotatingPhrases && hero.rotatingPhrases.length > 0
                    ? hero.rotatingPhrases[0]
                    : hero.headlineHighlight}
                </Box>
              </Typography>
              <Typography variant="body2" sx={{ color: previewMuted, mb: 2, maxWidth: 560, mx: hero.layout === "centered" || hero.textAlign === "center" ? "auto" : 0 }}>
                {hero.subheadline}
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  gap: 1.5,
                  flexWrap: "wrap",
                  justifyContent: hero.layout === "centered" || hero.textAlign === "center" ? "center" : "flex-start",
                  mb: 2,
                }}
              >
                {hero.primaryCtaVisible && (
                  <Button size="small" variant="contained" sx={{ bgcolor: previewAccent, color: "#07111F", fontWeight: 700 }}>
                    {hero.primaryCtaText}
                  </Button>
                )}
                {hero.secondaryCtaVisible && (
                  <Button size="small" variant="outlined" sx={{ color: previewText, borderColor: previewMuted }}>
                    {hero.secondaryCtaText}
                  </Button>
                )}
              </Box>
              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 2,
                  justifyContent: hero.layout === "centered" || hero.textAlign === "center" ? "center" : "flex-start",
                }}
              >
                {hero.proofItems.map((item, idx) => (
                  <Box key={idx} sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, color: previewMuted, fontSize: "0.75rem" }}>
                    <CheckCircleOutlineIcon sx={{ fontSize: 14, color: previewAccent }} />
                    <span>{item}</span>
                  </Box>
                ))}
              </Box>
            </Box>

            {hero.layout === "split" && hero.showSolutionStudio && (
              <Box
                sx={{
                  position: "relative",
                  zIndex: 2,
                  bgcolor: "#0F1F33",
                  border: "1px solid rgba(255,255,255,0.16)",
                  borderRadius: "10px",
                  p: 2,
                }}
              >
                <Typography variant="caption" fontWeight={700} sx={{ color: previewAccent, textTransform: "uppercase" }}>
                  {hero.solutionCardEyebrow}
                </Typography>
                <Typography variant="subtitle2" fontWeight={700} sx={{ color: previewText, mb: 1.5 }}>
                  {hero.solutionCardTitle}
                </Typography>
                <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                  {hero.solutionTabs.slice(0, 3).map((tab, i) => (
                    <Chip
                      key={tab.key || i}
                      label={tab.label}
                      size="small"
                      sx={{
                        bgcolor: i === 0 ? previewAccent : "rgba(255,255,255,0.08)",
                        color: i === 0 ? "#07111F" : previewText,
                        fontWeight: 700,
                      }}
                    />
                  ))}
                </Box>
              </Box>
            )}
          </Box>
        </CardContent>
      </Card>

      {/* Section 1: Script & Copy */}
      <Card variant="outlined" sx={{ borderRadius: 2 }}>
        <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
          <Typography variant="subtitle1" fontWeight={700} gutterBottom>
            1. Hero Script &amp; Messaging
          </Typography>
          <Divider sx={{ mb: 2.5 }} />
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2.5 }}>
            <TextField
              label="Eyebrow Tagline"
              value={hero.eyebrowText}
              onChange={(e) => setHero((p) => ({ ...p, eyebrowText: e.target.value }))}
              fullWidth
            />
            <TextField
              label="Headline Primary Line"
              value={hero.headlinePrimary}
              onChange={(e) => setHero((p) => ({ ...p, headlinePrimary: e.target.value }))}
              fullWidth
            />
            <TextField
              label="Headline Accent / Highlight Text"
              value={hero.headlineHighlight}
              onChange={(e) => setHero((p) => ({ ...p, headlineHighlight: e.target.value }))}
              fullWidth
            />
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={Boolean(hero.enableRotatingPhrases)}
                    onChange={(e) => setHero((p) => ({ ...p, enableRotatingPhrases: e.target.checked }))}
                  />
                }
                label="Rotate Highlight Phrases Automatically"
              />
            </Box>
            {hero.enableRotatingPhrases && (
              <TextField
                label="Rotating Phrases (comma-separated)"
                value={hero.rotatingPhrases.join(", ")}
                onChange={(e) =>
                  setHero((p) => ({
                    ...p,
                    rotatingPhrases: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  }))
                }
                fullWidth
                sx={{ gridColumn: { md: "span 2" } }}
              />
            )}
            <TextField
              label="Subheadline Description"
              value={hero.subheadline}
              onChange={(e) => setHero((p) => ({ ...p, subheadline: e.target.value }))}
              multiline
              rows={3}
              fullWidth
              sx={{ gridColumn: { md: "span 2" } }}
            />
            <TextField
              label="Trust Proof Checks (comma-separated)"
              value={hero.proofItems.join(", ")}
              onChange={(e) =>
                setHero((p) => ({
                  ...p,
                  proofItems: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                }))
              }
              fullWidth
              sx={{ gridColumn: { md: "span 2" } }}
            />
          </Box>
        </CardContent>
      </Card>

      {/* Section 2: Call-To-Action Buttons */}
      <Card variant="outlined" sx={{ borderRadius: 2 }}>
        <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
          <Typography variant="subtitle1" fontWeight={700} gutterBottom>
            2. Call-To-Action (CTA) Buttons
          </Typography>
          <Divider sx={{ mb: 2.5 }} />
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr auto" }, gap: 2, alignItems: "center" }}>
            <TextField
              label="Primary CTA Label"
              value={hero.primaryCtaText}
              onChange={(e) => setHero((p) => ({ ...p, primaryCtaText: e.target.value }))}
              fullWidth
            />
            <TextField
              label="Primary CTA URL (e.g. /contact or https://...)"
              value={hero.primaryCtaUrl}
              onChange={(e) => setHero((p) => ({ ...p, primaryCtaUrl: e.target.value }))}
              fullWidth
            />
            <FormControlLabel
              control={
                <Switch
                  checked={Boolean(hero.primaryCtaVisible)}
                  onChange={(e) => setHero((p) => ({ ...p, primaryCtaVisible: e.target.checked }))}
                />
              }
              label="Show"
            />

            <TextField
              label="Secondary CTA Label"
              value={hero.secondaryCtaText}
              onChange={(e) => setHero((p) => ({ ...p, secondaryCtaText: e.target.value }))}
              fullWidth
            />
            <TextField
              label="Secondary CTA URL (e.g. /portfolio)"
              value={hero.secondaryCtaUrl}
              onChange={(e) => setHero((p) => ({ ...p, secondaryCtaUrl: e.target.value }))}
              fullWidth
            />
            <FormControlLabel
              control={
                <Switch
                  checked={Boolean(hero.secondaryCtaVisible)}
                  onChange={(e) => setHero((p) => ({ ...p, secondaryCtaVisible: e.target.checked }))}
                />
              }
              label="Show"
            />
          </Box>
        </CardContent>
      </Card>

      {/* Section 3: Design, Background & Image */}
      <Card variant="outlined" sx={{ borderRadius: 2 }}>
        <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
          <Typography variant="subtitle1" fontWeight={700} gutterBottom>
            3. Hero Design, Colors &amp; Background Image
          </Typography>
          <Divider sx={{ mb: 2.5 }} />
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" }, gap: 2.5 }}>
            <TextField
              select
              label="Hero Layout"
              value={hero.layout}
              onChange={(e) => setHero((p) => ({ ...p, layout: e.target.value as any }))}
              fullWidth
            >
              <MenuItem value="split">Split 2-Column (Copy + Solution Card)</MenuItem>
              <MenuItem value="centered">Centered Editorial Hero</MenuItem>
            </TextField>
            <TextField
              select
              label="Text Alignment"
              value={hero.textAlign}
              onChange={(e) => setHero((p) => ({ ...p, textAlign: e.target.value as any }))}
              fullWidth
            >
              <MenuItem value="left">Left Aligned</MenuItem>
              <MenuItem value="center">Center Aligned</MenuItem>
            </TextField>
            <TextField
              select
              label="Headline Scale"
              value={hero.headlineSize}
              onChange={(e) => setHero((p) => ({ ...p, headlineSize: e.target.value as any }))}
              fullWidth
            >
              <MenuItem value="compact">Compact</MenuItem>
              <MenuItem value="standard">Standard</MenuItem>
              <MenuItem value="display">Large Display</MenuItem>
            </TextField>

            <TextField
              select
              label="Viewport Height"
              value={hero.minHeight}
              onChange={(e) => setHero((p) => ({ ...p, minHeight: e.target.value as any }))}
              fullWidth
            >
              <MenuItem value="screen">Full Screen (100dvh)</MenuItem>
              <MenuItem value="relaxed">Relaxed (75vh)</MenuItem>
              <MenuItem value="compact">Compact (60vh)</MenuItem>
            </TextField>
            <TextField
              select
              label="Background Mode"
              value={hero.backgroundType}
              onChange={(e) => setHero((p) => ({ ...p, backgroundType: e.target.value as any }))}
              fullWidth
            >
              <MenuItem value="theme">Follow Visitor Theme Palette</MenuItem>
              <MenuItem value="solid">Custom Solid Color</MenuItem>
              <MenuItem value="image">Custom Background Image</MenuItem>
            </TextField>
            <TextField
              select
              label="Background Image Focus"
              value={hero.backgroundPosition}
              onChange={(e) => setHero((p) => ({ ...p, backgroundPosition: e.target.value as any }))}
              fullWidth
            >
              <MenuItem value="center">Center</MenuItem>
              <MenuItem value="top">Top</MenuItem>
              <MenuItem value="bottom">Bottom</MenuItem>
            </TextField>

            <TextField
              label="Background Hex Color (Optional)"
              placeholder="#07111F"
              value={hero.backgroundColor}
              onChange={(e) => setHero((p) => ({ ...p, backgroundColor: e.target.value }))}
              fullWidth
            />
            <TextField
              label="Accent / Highlight Hex (Optional)"
              placeholder="#38BDF8"
              value={hero.accentColor}
              onChange={(e) => setHero((p) => ({ ...p, accentColor: e.target.value }))}
              fullWidth
            />
            <TextField
              label="Headline Text Hex (Optional)"
              placeholder="#F8FAFC"
              value={hero.textColor}
              onChange={(e) => setHero((p) => ({ ...p, textColor: e.target.value }))}
              fullWidth
            />
          </Box>

          {/* Image Upload & Overlay Controls */}
          <Box sx={{ mt: 3, p: 2, borderRadius: "8px", border: `1px solid ${tokens.colors.secondary[200]}`, bgcolor: tokens.colors.secondary[50] }}>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1.6fr auto" }, gap: 2, alignItems: "center" }}>
              <TextField
                label="Background Image URL (Cloudinary / CDN / HTTPS)"
                value={hero.backgroundImageUrl}
                onChange={(e) => setHero((p) => ({ ...p, backgroundImageUrl: e.target.value }))}
                fullWidth
              />
              <Button
                component="label"
                variant="outlined"
                startIcon={<UploadFileIcon />}
                disabled={uploadingImage}
                sx={{ height: 54 }}
              >
                {uploadingImage ? "Uploading..." : "Upload Hero BG"}
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={(e) => handleBackgroundUpload(e.target.files?.[0])}
                />
              </Button>
            </Box>

            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr 1fr" }, gap: 2.5, mt: 2, alignItems: "center" }}>
              <TextField
                label="Image Alt Description"
                value={hero.backgroundImageAlt}
                onChange={(e) => setHero((p) => ({ ...p, backgroundImageAlt: e.target.value }))}
                fullWidth
              />
              <TextField
                label="Overlay Scrim Color"
                value={hero.backgroundOverlayColor}
                onChange={(e) => setHero((p) => ({ ...p, backgroundOverlayColor: e.target.value }))}
                fullWidth
              />
              <Box>
                <Typography variant="caption" fontWeight={600} color="text.secondary">
                  Image Overlay Opacity: {hero.backgroundOverlayOpacity}%
                </Typography>
                <Slider
                  value={hero.backgroundOverlayOpacity ?? 65}
                  min={0}
                  max={95}
                  onChange={(_, val) => setHero((p) => ({ ...p, backgroundOverlayOpacity: Number(val) }))}
                />
              </Box>
            </Box>
          </Box>

          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, mt: 2 }}>
            <FormControlLabel
              control={<Switch checked={Boolean(hero.showGridPattern)} onChange={(e) => setHero((p) => ({ ...p, showGridPattern: e.target.checked }))} />}
              label="Show Isometric Vector Backdrop"
            />
            <FormControlLabel
              control={<Switch checked={Boolean(hero.showSolutionStudio)} onChange={(e) => setHero((p) => ({ ...p, showSolutionStudio: e.target.checked }))} />}
              label="Show Interactive Solution Studio Card"
            />
            <FormControlLabel
              control={<Switch checked={Boolean(hero.showBottomTicker)} onChange={(e) => setHero((p) => ({ ...p, showBottomTicker: e.target.checked }))} />}
              label="Show Bottom Ecosystem Strip"
            />
          </Box>
        </CardContent>
      </Card>

      {/* Section 4: Interactive Solution Studio & Bottom Strip */}
      <Card variant="outlined" sx={{ borderRadius: 2 }}>
        <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
          <Typography variant="subtitle1" fontWeight={700} gutterBottom>
            4. Solution Studio Tabs &amp; Bottom Strip
          </Typography>
          <Divider sx={{ mb: 2.5 }} />
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" }, gap: 2, mb: 3 }}>
            <TextField
              label="Studio Card Eyebrow"
              value={hero.solutionCardEyebrow}
              onChange={(e) => setHero((p) => ({ ...p, solutionCardEyebrow: e.target.value }))}
              fullWidth
            />
            <TextField
              label="Studio Card Heading"
              value={hero.solutionCardTitle}
              onChange={(e) => setHero((p) => ({ ...p, solutionCardTitle: e.target.value }))}
              fullWidth
            />
            <TextField
              label="Status Pill Text"
              value={hero.solutionCardStatusLabel}
              onChange={(e) => setHero((p) => ({ ...p, solutionCardStatusLabel: e.target.value }))}
              fullWidth
            />
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" }, gap: 2, mb: 3 }}>
            {hero.solutionTabs.slice(0, 3).map((tab, idx) => (
              <Card key={tab.key || idx} variant="outlined" sx={{ p: 2, borderRadius: 1.5, bgcolor: tokens.colors.secondary[50] }}>
                <Typography variant="caption" fontWeight={700} color="primary" display="block" sx={{ mb: 1.5 }}>
                  Tab #{idx + 1}
                </Typography>
                <Box sx={{ display: "grid", gap: 1.5 }}>
                  <TextField size="small" label="Tab Label" value={tab.label} onChange={(e) => updateSolutionTab(idx, { label: e.target.value })} />
                  <TextField size="small" label="Kicker" value={tab.kicker} onChange={(e) => updateSolutionTab(idx, { kicker: e.target.value })} />
                  <TextField size="small" label="Card Title" value={tab.title} onChange={(e) => updateSolutionTab(idx, { title: e.target.value })} />
                  <TextField
                    size="small"
                    label="Tags (comma-separated)"
                    value={(tab.stack || []).join(", ")}
                    onChange={(e) =>
                      updateSolutionTab(idx, {
                        stack: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                      })
                    }
                  />
                  <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}>
                    <TextField size="small" label="Metric Value" value={tab.stat} onChange={(e) => updateSolutionTab(idx, { stat: e.target.value })} />
                    <TextField size="small" label="Metric Label" value={tab.statLabel} onChange={(e) => updateSolutionTab(idx, { statLabel: e.target.value })} />
                  </Box>
                </Box>
              </Card>
            ))}
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr 1fr" }, gap: 2 }}>
            <TextField
              label="Bottom Strip Label"
              value={hero.bottomBarLabel}
              onChange={(e) => setHero((p) => ({ ...p, bottomBarLabel: e.target.value }))}
              fullWidth
            />
            <TextField
              label="Industry Tags (comma-separated)"
              value={hero.bottomBarTags.join(", ")}
              onChange={(e) =>
                setHero((p) => ({
                  ...p,
                  bottomBarTags: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                }))
              }
              fullWidth
            />
            <TextField
              label="Ownership Guarantee Text"
              value={hero.ownershipText}
              onChange={(e) => setHero((p) => ({ ...p, ownershipText: e.target.value }))}
              fullWidth
            />
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
