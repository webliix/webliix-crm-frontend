import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardHeader from "@mui/material/CardHeader";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import AssignmentTurnedInOutlinedIcon from "@mui/icons-material/AssignmentTurnedInOutlined";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useNavigate } from "react-router-dom";
import { useDashboard } from "@/modules/dashboard/hooks/useDashboard";
import { tokens } from "@/theme/tokens";

function RadialRing({
  percentage,
  color,
  trackColor = "#e2e8f0",
  label,
}: {
  percentage: number;
  color: string;
  trackColor?: string;
  label: string;
}) {
  const clamped = Math.max(0, Math.min(100, percentage));
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <Box sx={{ position: "relative", width: 76, height: 76, flexShrink: 0 }}>
      <svg width="76" height="76" viewBox="0 0 76 76">
        <circle
          cx="38"
          cy="38"
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth="7"
        />
        <circle
          cx="38"
          cy="38"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform="rotate(-90 38 38)"
        />
      </svg>
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Typography variant="subtitle2" fontWeight={800} color="#0f172a" lineHeight={1}>
          {clamped}%
        </Typography>
        <Typography variant="caption" sx={{ fontSize: "0.62rem", color: "#64748b", fontWeight: 600 }}>
          {label}
        </Typography>
      </Box>
    </Box>
  );
}

function SegmentedDistributionBar({
  segments,
  total,
}: {
  segments: { label: string; value: number; color: string }[];
  total: number;
}) {
  const safeTotal = total > 0 ? total : segments.reduce((sum, s) => sum + s.value, 0);

  return (
    <Box sx={{ display: "grid", gap: 1 }}>
      <Box
        sx={{
          height: 10,
          borderRadius: 99,
          overflow: "hidden",
          bgcolor: "#f1f5f9",
          display: "flex",
        }}
      >
        {safeTotal > 0 &&
          segments.map((seg) =>
            seg.value > 0 ? (
              <Tooltip key={seg.label} title={`${seg.label}: ${seg.value}`}>
                <Box
                  sx={{
                    width: `${(seg.value / safeTotal) * 100}%`,
                    bgcolor: seg.color,
                    transition: "width 0.3s ease",
                  }}
                />
              </Tooltip>
            ) : null
          )}
      </Box>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5 }}>
        {segments.map((seg) => (
          <Box key={seg.label} sx={{ display: "flex", alignItems: "center", gap: 0.6 }}>
            <Box sx={{ width: 8, height: 8, borderRadius: 0.5, bgcolor: seg.color }} />
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              {seg.label}: <strong style={{ color: "#0f172a" }}>{seg.value}</strong>
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

export function DashboardOperationsOverview() {
  const { data } = useDashboard();
  const navigate = useNavigate();

  if (!data) return null;

  const inv = data.invoices;
  const proj = data.projects;
  const tix = data.tickets;

  const totalInvoices = inv?.totalInvoices || 0;
  const paidInvoices = inv?.paidInvoices || 0;
  const pendingInvoices = inv?.pendingInvoices || 0;
  const overdueInvoices = inv?.overdueInvoices || 0;
  const invoicePaidPct = totalInvoices > 0 ? Math.round((paidInvoices / totalInvoices) * 100) : 0;

  const totalProjects = proj?.totalProjects || 0;
  const inProgressProjects = proj?.inProgressProjects || 0;
  const completedProjects = proj?.completedProjects || 0;
  const planningProjects = proj?.planningProjects || 0;
  const projectCompletedPct = totalProjects > 0 ? Math.round((completedProjects / totalProjects) * 100) : 0;

  const openTickets = tix?.openTickets || 0;
  const inProgressTickets = tix?.inProgressTickets || 0;
  const criticalTickets = tix?.criticalTickets || 0;
  const resolvedTickets = tix?.resolvedTickets || 0;
  const totalTickets = openTickets + inProgressTickets + resolvedTickets;
  const ticketResolvedPct = totalTickets > 0 ? Math.round((resolvedTickets / totalTickets) * 100) : 100;

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
        gap: 3,
      }}
    >
      {/* Financial Health */}
      <Card
        variant="outlined"
        onClick={() => navigate("/invoices")}
        sx={{
          borderRadius: 2.5,
          borderColor: tokens.colors.secondary[200],
          cursor: "pointer",
          transition: "all 0.2s ease",
          "&:hover": { borderColor: "#059669", boxShadow: 2, transform: "translateY(-2px)" },
        }}
      >
        <CardHeader
          avatar={
            <Box sx={{ width: 38, height: 38, borderRadius: 1.5, bgcolor: "#ecfdf5", color: "#059669", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <ReceiptLongOutlinedIcon fontSize="small" />
            </Box>
          }
          title={<Typography variant="subtitle1" fontWeight={700}>Billing &amp; Invoices</Typography>}
          subheader="Live collection & settlement breakdown"
          action={
            <Tooltip title="View All Invoices">
              <IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate("/invoices"); }}>
                <ArrowForwardIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          }
          sx={{ pb: 1.25 }}
        />
        <Divider />
        <CardContent sx={{ display: "grid", gap: 2.25, pt: 2.25 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2.25 }}>
            <RadialRing percentage={invoicePaidPct} color="#059669" label="Paid" />
            <Box sx={{ flex: 1 }}>
              <Typography variant="body2" fontWeight={700} color="#0f172a">
                {paidInvoices} / {totalInvoices} Invoices Cleared
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.25 }}>
                {overdueInvoices > 0
                  ? `${overdueInvoices} overdue • ${pendingInvoices} pending payment`
                  : `${pendingInvoices} awaiting upcoming due dates`}
              </Typography>
            </Box>
          </Box>

          <SegmentedDistributionBar
            total={totalInvoices}
            segments={[
              { label: "Paid", value: paidInvoices, color: "#059669" },
              { label: "Pending", value: pendingInvoices, color: "#f59e0b" },
              { label: "Overdue", value: overdueInvoices, color: "#ef4444" },
            ]}
          />
        </CardContent>
      </Card>

      {/* Project Execution */}
      <Card
        variant="outlined"
        onClick={() => navigate("/projects")}
        sx={{
          borderRadius: 2.5,
          borderColor: tokens.colors.secondary[200],
          cursor: "pointer",
          transition: "all 0.2s ease",
          "&:hover": { borderColor: "#0284c7", boxShadow: 2, transform: "translateY(-2px)" },
        }}
      >
        <CardHeader
          avatar={
            <Box sx={{ width: 38, height: 38, borderRadius: 1.5, bgcolor: "#f0f9ff", color: "#0284c7", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <AssignmentTurnedInOutlinedIcon fontSize="small" />
            </Box>
          }
          title={<Typography variant="subtitle1" fontWeight={700}>Project Delivery</Typography>}
          subheader="Phase execution & milestone velocity"
          action={
            <Tooltip title="View All Projects">
              <IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate("/projects"); }}>
                <ArrowForwardIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          }
          sx={{ pb: 1.25 }}
        />
        <Divider />
        <CardContent sx={{ display: "grid", gap: 2.25, pt: 2.25 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2.25 }}>
            <RadialRing percentage={projectCompletedPct} color="#0284c7" label="Done" />
            <Box sx={{ flex: 1 }}>
              <Typography variant="body2" fontWeight={700} color="#0f172a">
                {inProgressProjects} Active Delivery Streams
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.25 }}>
                {proj?.activeMilestones ?? 0} active milestones across {totalProjects} contracts
              </Typography>
            </Box>
          </Box>

          <SegmentedDistributionBar
            total={totalProjects}
            segments={[
              { label: "In Progress", value: inProgressProjects, color: "#0284c7" },
              { label: "Planning", value: planningProjects, color: "#64748b" },
              { label: "Completed", value: completedProjects, color: "#10b981" },
            ]}
          />
        </CardContent>
      </Card>

      {/* Support & SLA */}
      <Card
        variant="outlined"
        onClick={() => navigate("/tickets")}
        sx={{
          borderRadius: 2.5,
          borderColor: tokens.colors.secondary[200],
          cursor: "pointer",
          transition: "all 0.2s ease",
          "&:hover": { borderColor: "#d97706", boxShadow: 2, transform: "translateY(-2px)" },
        }}
      >
        <CardHeader
          avatar={
            <Box sx={{ width: 38, height: 38, borderRadius: 1.5, bgcolor: "#fffbeb", color: "#d97706", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <SupportAgentOutlinedIcon fontSize="small" />
            </Box>
          }
          title={<Typography variant="subtitle1" fontWeight={700}>Support &amp; Tickets</Typography>}
          subheader="Customer SLA & resolution mix"
          action={
            <Tooltip title="View All Tickets">
              <IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate("/tickets"); }}>
                <ArrowForwardIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          }
          sx={{ pb: 1.25 }}
        />
        <Divider />
        <CardContent sx={{ display: "grid", gap: 2.25, pt: 2.25 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2.25 }}>
            <RadialRing
              percentage={ticketResolvedPct}
              color={criticalTickets > 0 ? "#f59e0b" : "#6366f1"}
              label="Solved"
            />
            <Box sx={{ flex: 1 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                <Typography variant="body2" fontWeight={700} color="#0f172a">
                  {openTickets + inProgressTickets} Active Tickets
                </Typography>
                <Chip
                  label={criticalTickets > 0 ? `${criticalTickets} CRITICAL` : "STABLE"}
                  color={criticalTickets > 0 ? "error" : "success"}
                  size="small"
                  sx={{ fontWeight: 700, height: 20, fontSize: "0.68rem" }}
                />
              </Box>
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.25 }}>
                {resolvedTickets} resolved out of {totalTickets} total requests
              </Typography>
            </Box>
          </Box>

          <SegmentedDistributionBar
            total={totalTickets}
            segments={[
              { label: "Open", value: openTickets, color: "#3b82f6" },
              { label: "In Progress", value: inProgressTickets, color: "#f59e0b" },
              { label: "Resolved", value: resolvedTickets, color: "#10b981" },
            ]}
          />
        </CardContent>
      </Card>
    </Box>
  );
}
