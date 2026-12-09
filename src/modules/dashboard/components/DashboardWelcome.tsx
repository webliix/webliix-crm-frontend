import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import TrendingUpOutlinedIcon from "@mui/icons-material/TrendingUpOutlined";
import { useAppSelector } from "@/shared/hooks/redux";
import { selectUser } from "@/modules/auth/store/selectors";
import { formatDate } from "@/shared/utils/formatters";
import { tokens } from "@/theme/tokens";

export function DashboardWelcome() {
  const user = useAppSelector(selectUser);
  const fullName = user ? `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email : "Administrator";
  const userRole = user?.roles?.[0] || "SUPER_ADMIN";

  return (
    <Card
      variant="outlined"
      sx={{
        borderRadius: 2.5,
        borderColor: tokens.colors.secondary[200],
        background: "linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #1e3a8a 100%)",
        color: "#ffffff",
        boxShadow: "0 10px 28px -8px rgba(15, 23, 42, 0.28)",
        overflow: "hidden",
        position: "relative",
      }}
    >
      <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", md: "center" },
            gap: 2.5,
          }}
        >
          <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1, flexWrap: "wrap" }}>
              <Chip
                icon={<TrendingUpOutlinedIcon style={{ fontSize: 15, color: "#38bdf8" }} />}
                label="Live Workspace Telemetry"
                size="small"
                sx={{
                  bgcolor: "rgba(56, 189, 248, 0.14)",
                  color: "#e0f2fe",
                  border: "1px solid rgba(56, 189, 248, 0.28)",
                  fontWeight: 700,
                  fontSize: "0.72rem",
                }}
              />
              <Chip
                icon={<AdminPanelSettingsIcon style={{ fontSize: 15, color: "#a5b4fc" }} />}
                label={userRole.replace("ROLE_", "").replace(/_/g, " ")}
                size="small"
                sx={{
                  bgcolor: "rgba(99, 102, 241, 0.18)",
                  color: "#e0e7ff",
                  border: "1px solid rgba(165, 180, 252, 0.28)",
                  fontWeight: 700,
                  fontSize: "0.72rem",
                }}
              />
            </Box>

            <Typography
              variant="h5"
              fontWeight={800}
              sx={{ letterSpacing: "-0.02em", color: "#ffffff", mb: 0.5 }}
            >
              Welcome back, {fullName}
            </Typography>
            <Typography variant="body2" sx={{ color: "rgba(226, 232, 240, 0.85)", maxWidth: 640 }}>
              Real-time overview of revenue settlement, active client engagements, sales leads, and support SLAs.
            </Typography>
          </Box>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.25,
              px: 2,
              py: 1.25,
              borderRadius: 2,
              bgcolor: "rgba(255, 255, 255, 0.08)",
              border: "1px solid rgba(255, 255, 255, 0.16)",
              backdropFilter: "blur(8px)",
            }}
          >
            <CalendarTodayOutlinedIcon sx={{ fontSize: 16, color: "#93c5fd" }} />
            <Typography variant="caption" fontWeight={700} sx={{ color: "#f8fafc", letterSpacing: "0.02em" }}>
              {formatDate(new Date())}
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
