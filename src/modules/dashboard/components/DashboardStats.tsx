import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import ReceiptOutlinedIcon from "@mui/icons-material/ReceiptOutlined";
import ArrowOutwardIcon from "@mui/icons-material/ArrowOutward";
import { CardSkeleton, ErrorState } from "@/shared/components/ui/feedback";
import { useDashboard } from "@/modules/dashboard/hooks/useDashboard";
import { formatCurrency } from "@/shared/utils/formatters";
import { useNavigate } from "react-router-dom";
import { tokens } from "@/theme/tokens";

interface KpiDef {
  title: string;
  value: string | number;
  subtitle: string;
  badge: string;
  accent: string;
  iconBg: string;
  icon: React.ReactNode;
  route: string;
}

export function DashboardStats() {
  const { data, isLoading, isError, refetch } = useDashboard();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            lg: "repeat(4, 1fr)",
          },
          gap: 2.5,
        }}
      >
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </Box>
    );
  }

  if (isError || !data) {
    return <ErrorState message="Unable to load operational dashboard metrics" onRetry={refetch} />;
  }

  const revenueValue = data.invoices?.totalRevenue
    ? formatCurrency(data.invoices.totalRevenue)
    : formatCurrency(0);
  const paidInvoicesCount = data.invoices?.paidInvoices ?? 0;
  const totalInvoicesCount = data.invoices?.totalInvoices ?? 0;
  const settlementPct = totalInvoicesCount > 0 ? Math.round((paidInvoicesCount / totalInvoicesCount) * 100) : 0;

  const inProgressProjects = data.projects?.inProgressProjects ?? 0;
  const totalProjects = data.projects?.totalProjects ?? 0;
  const totalTasks = data.projects?.totalTasks ?? 0;

  const totalCustomers = data.customers?.totalCustomers ?? 0;
  const activeCustomers = data.customers?.activeCustomers ?? 0;
  const newCustomersThisMonth = data.customers?.newThisMonth ?? 0;

  const pendingInvoices = (data.invoices?.pendingInvoices ?? 0) + (data.invoices?.overdueInvoices ?? 0);
  const overdueInvoices = data.invoices?.overdueInvoices ?? 0;

  const kpis: KpiDef[] = [
    {
      title: "Total Revenue (INR)",
      value: revenueValue,
      subtitle: `${paidInvoicesCount} of ${totalInvoicesCount} invoices settled`,
      badge: `${settlementPct}% settled`,
      accent: "#059669",
      iconBg: "#ecfdf5",
      icon: <AccountBalanceWalletOutlinedIcon sx={{ fontSize: 22, color: "#059669" }} />,
      route: "/invoices",
    },
    {
      title: "Leads Pipeline",
      value: data.totalLeads ?? 0,
      subtitle: `${data.recentLeads?.length ?? 0} recent prospect inquiries`,
      badge: "Sales Funnel",
      accent: "#2563eb",
      iconBg: "#eff6ff",
      icon: <PeopleOutlineIcon sx={{ fontSize: 22, color: "#2563eb" }} />,
      route: "/leads",
    },
    {
      title: "Active Projects",
      value: inProgressProjects,
      subtitle: `${totalProjects} total • ${totalTasks} tasks tracked`,
      badge: "Delivery",
      accent: "#0284c7",
      iconBg: "#f0f9ff",
      icon: <AssignmentOutlinedIcon sx={{ fontSize: 22, color: "#0284c7" }} />,
      route: "/projects",
    },
    {
      title: "Customer Accounts",
      value: totalCustomers,
      subtitle: `${activeCustomers} active • +${newCustomersThisMonth} this month`,
      badge: "Clients",
      accent: "#d97706",
      iconBg: "#fffbeb",
      icon: <BusinessOutlinedIcon sx={{ fontSize: 22, color: "#d97706" }} />,
      route: "/customers",
    },
    {
      title: "Open & Due Invoices",
      value: pendingInvoices,
      subtitle: overdueInvoices > 0 ? `${overdueInvoices} overdue requiring action` : "All receivables on schedule",
      badge: overdueInvoices > 0 ? `${overdueInvoices} Overdue` : "On Track",
      accent: overdueInvoices > 0 ? "#dc2626" : "#4f46e5",
      iconBg: overdueInvoices > 0 ? "#fef2f2" : "#eef2ff",
      icon: <ReceiptOutlinedIcon sx={{ fontSize: 22, color: overdueInvoices > 0 ? "#dc2626" : "#4f46e5" }} />,
      route: "/invoices",
    },
  ];

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr",
          sm: "repeat(2, 1fr)",
          md: "repeat(3, 1fr)",
          lg: "repeat(5, 1fr)",
        },
        gap: 2.25,
      }}
    >
      {kpis.map((kpi) => (
        <Card
          key={kpi.title}
          variant="outlined"
          onClick={() => navigate(kpi.route)}
          sx={{
            borderRadius: 2.5,
            borderColor: tokens.colors.secondary[200],
            borderTop: `3px solid ${kpi.accent}`,
            bgcolor: "#ffffff",
            cursor: "pointer",
            transition: "all 0.18s ease",
            "&:hover": {
              borderColor: kpi.accent,
              boxShadow: "0 10px 24px -10px rgba(15, 23, 42, 0.14)",
              transform: "translateY(-2px)",
            },
          }}
        >
          <CardContent sx={{ p: 2.5 }}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.75 }}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 1.75,
                  bgcolor: kpi.iconBg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {kpi.icon}
              </Box>
              <Chip
                label={kpi.badge}
                size="small"
                sx={{
                  height: 22,
                  fontSize: "0.7rem",
                  fontWeight: 700,
                  bgcolor: kpi.iconBg,
                  color: kpi.accent,
                  borderRadius: 1,
                }}
              />
            </Box>

            <Typography
              variant="caption"
              fontWeight={700}
              color="text.secondary"
              sx={{ textTransform: "uppercase", letterSpacing: "0.04em", display: "block" }}
            >
              {kpi.title}
            </Typography>
            <Typography
              variant="h5"
              fontWeight={800}
              sx={{ color: tokens.colors.secondary[900], my: 0.5, letterSpacing: "-0.02em" }}
            >
              {kpi.value}
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
              <Typography variant="caption" color="text.secondary" noWrap>
                {kpi.subtitle}
              </Typography>
              <ArrowOutwardIcon sx={{ fontSize: 14, color: "text.disabled", flexShrink: 0 }} />
            </Box>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}
