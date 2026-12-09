import { useState, useEffect } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import IconButton from "@mui/material/IconButton";
import CircularProgress from "@mui/material/CircularProgress";
import Alert from "@mui/material/Alert";
import { BrandLoader } from "@/shared/components/ui/feedback/BrandLoader";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import HourglassTopOutlinedIcon from "@mui/icons-material/HourglassTopOutlined";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import PaymentOutlinedIcon from "@mui/icons-material/PaymentOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditNoteOutlinedIcon from "@mui/icons-material/EditNoteOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import PrintOutlinedIcon from "@mui/icons-material/PrintOutlined";
import TablePagination from "@mui/material/TablePagination";
import { tokens } from "@/theme/tokens";
import { http } from "@/shared/services/http";
import { invoiceApi, type InvoiceItem, type InvoiceDashboardData, type InvoiceTemplateConfig } from "../api/invoiceApi";
import { customerService } from "@/modules/customers/services/customer.service";
import { projectApi, type ProjectItem } from "@/modules/projects/api/projectApi";
import type { CustomerResponse } from "@/modules/customers/types/customer.types";
import { formatCurrency, getCurrencySymbol } from "@/shared/utils/formatters";
import { CURRENCY_OPTIONS } from "@/shared/constants/localization";
import { OfficialInvoiceDocument } from "../components/OfficialInvoiceDocument";

export default function InvoiceListPage() {
  const [invoices, setInvoices] = useState<InvoiceItem[]>([]);
  const [customers, setCustomers] = useState<CustomerResponse[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [page, setPage] = useState<number>(0);
  const [rowsPerPage, setRowsPerPage] = useState<number>(20);
  const [totalElements, setTotalElements] = useState<number>(0);
  const [dashboardStats, setDashboardStats] = useState<InvoiceDashboardData | null>(null);

  // Create Invoice Dialog State
  const [createDialogOpen, setCreateDialogOpen] = useState<boolean>(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | "">("");
  const [selectedProjectId, setSelectedProjectId] = useState<number | "">("");
  const [invoiceCurrency, setInvoiceCurrency] = useState<string>("INR");
  const [invoiceCustomRate, setInvoiceCustomRate] = useState<string>("");
  const [fxRates, setFxRates] = useState<Record<string, number>>({ INR: 1, USD: 85, EUR: 92, GBP: 108, AED: 23.15, AUD: 55, CAD: 61.5, SGD: 63.5 });
  const [selectedProjectBilling, setSelectedProjectBilling] = useState<any>(null);
  const [loadingProjectBilling, setLoadingProjectBilling] = useState<boolean>(false);
  const [issueDate, setIssueDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [dueDate, setDueDate] = useState<string>("");
  const [invoiceItems, setInvoiceItems] = useState<{ itemName: string; description: string; quantity: number; unitPrice: number }[]>([
    { itemName: "Consulting & Deliverables", description: "", quantity: 1, unitPrice: 0 },
  ]);
  const [taxAmount, setTaxAmount] = useState<number>(0);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [notes, setNotes] = useState<string>("");
  const [submittingInvoice, setSubmittingInvoice] = useState<boolean>(false);
  const [createSuccessMsg, setCreateSuccessMsg] = useState<string | null>(null);

  // Edit Invoice Dialog State
  const [editDialogOpen, setEditDialogOpen] = useState<boolean>(false);
  const [editingInvoiceId, setEditingInvoiceId] = useState<number | null>(null);
  const [editingInvoiceNumber, setEditingInvoiceNumber] = useState<string>("");
  const [editStatus, setEditStatus] = useState<string>("DRAFT");
  const [editCurrency, setEditCurrency] = useState<string>("INR");
  const [editCustomRate, setEditCustomRate] = useState<string>("");
  const [editPaidAmount, setEditPaidAmount] = useState<number>(0);
  const [editIssueDate, setEditIssueDate] = useState<string>("");
  const [editDueDate, setEditDueDate] = useState<string>("");
  const [editNotes, setEditNotes] = useState<string>("");
  const [editTax, setEditTax] = useState<number>(0);
  const [editDiscount, setEditDiscount] = useState<number>(0);
  const [editItems, setEditItems] = useState<{ itemName: string; description: string; quantity: number; unitPrice: number }[]>([]);
  const [submittingEdit, setSubmittingEdit] = useState<boolean>(false);
  const [editError, setEditError] = useState<string | null>(null);

  // Delete Invoice Dialog State
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [deletingInvoiceId, setDeletingInvoiceId] = useState<number | null>(null);
  const [deletingInvoiceNumber, setDeletingInvoiceNumber] = useState<string>("");
  const [deletingInvoice, setDeletingInvoice] = useState<boolean>(false);

  // Record Payment Dialog State
  const [paymentDialogOpen, setPaymentDialogOpen] = useState<boolean>(false);
  const [paymentInvoice, setPaymentInvoice] = useState<InvoiceItem | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<string>("BANK_TRANSFER");
  const [paymentRef, setPaymentRef] = useState<string>("");
  const [paymentNotes, setPaymentNotes] = useState<string>("");
  const [submittingPayment, setSubmittingPayment] = useState<boolean>(false);

  // Preview / Print Official Invoice State
  const [previewInvoice, setPreviewInvoice] = useState<InvoiceItem | null>(null);
  const [invoiceTemplate, setInvoiceTemplate] = useState<InvoiceTemplateConfig>({
    companyName: "Webliix",
    titleText: "INVOICE #{{INVOICE_NUMBER}}",
  });

  const handleOpenPreview = async (inv: InvoiceItem) => {
    try {
      const details = await invoiceApi.getInvoice(inv.id);
      setPreviewInvoice(details || inv);
    } catch {
      setPreviewInvoice(inv);
    }
  };

  const handleOpenEdit = async (inv: InvoiceItem) => {
    setEditingInvoiceId(inv.id);
    setEditingInvoiceNumber(inv.invoiceNumber);
    setEditStatus(inv.status || "DRAFT");
    const cur = (inv.currency || "INR").toUpperCase();
    setEditCurrency(cur);
    setEditCustomRate(
      cur !== "INR" && inv.exchangeRateToInr ? String(inv.exchangeRateToInr) : (cur !== "INR" && fxRates[cur] ? String(fxRates[cur]) : "")
    );
    setEditPaidAmount(inv.paidAmount || 0);
    setEditIssueDate(inv.issueDate ? inv.issueDate.split("T")[0] : "");
    setEditDueDate(inv.dueDate ? inv.dueDate.split("T")[0] : "");
    setEditNotes(inv.notes || "");
    setEditTax(inv.taxAmount || 0);
    setEditDiscount(inv.discountAmount || 0);
    setEditItems(
      inv.items && inv.items.length > 0
        ? inv.items.map((it) => ({
            itemName: it.itemName || "Consulting & Deliverables",
            description: it.description || "",
            quantity: Number(it.quantity) || 1,
            unitPrice: Number(it.unitPrice) || 0,
          }))
        : [{ itemName: inv.projectName || "Consulting & Deliverables", description: "", quantity: 1, unitPrice: inv.subtotal || inv.totalAmount || 0 }]
    );
    setEditError(null);
    setEditDialogOpen(true);

    try {
      const full = await invoiceApi.getInvoice(inv.id);
      if (full) {
        const fullCur = (full.currency || cur).toUpperCase();
        setEditCurrency(fullCur);
        setEditCustomRate(
          fullCur !== "INR" && full.exchangeRateToInr
            ? String(full.exchangeRateToInr)
            : (fullCur !== "INR" && fxRates[fullCur] ? String(fxRates[fullCur]) : "")
        );
        setEditTax(full.taxAmount || 0);
        setEditDiscount(full.discountAmount || 0);
        if (full.items && full.items.length > 0) {
          setEditItems(
            full.items.map((it) => ({
              itemName: it.itemName || "Consulting & Deliverables",
              description: it.description || "",
              quantity: Number(it.quantity) || 1,
              unitPrice: Number(it.unitPrice) || 0,
            }))
          );
        }
      }
    } catch {
      // keep existing fields if background detail fetch fails
    }
  };

  const handleAddEditItem = () => {
    setEditItems((prev) => [...prev, { itemName: "", description: "", quantity: 1, unitPrice: 0 }]);
  };

  const handleRemoveEditItem = (index: number) => {
    setEditItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleEditItemChange = (index: number, field: string, val: any) => {
    setEditItems((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: val };
      return next;
    });
  };

  const handleSaveEdit = async () => {
    if (!editingInvoiceId) return;
    setSubmittingEdit(true);
    setEditError(null);
    try {
      const updated = await invoiceApi.updateInvoice(editingInvoiceId, {
        status: editStatus,
        currency: editCurrency,
        exchangeRateToInr:
          editCurrency !== "INR" && editCustomRate && Number(editCustomRate) > 0
            ? Number(editCustomRate)
            : undefined,
        paidAmount: Number(editPaidAmount) || 0,
        issueDate: editIssueDate || undefined,
        dueDate: editDueDate || undefined,
        notes: editNotes,
        taxAmount: Number(editTax) || 0,
        discountAmount: Number(editDiscount) || 0,
        items: editItems.map((item) => ({
          itemName: item.itemName || "Consulting & Services",
          description: item.description,
          quantity: Number(item.quantity) || 1,
          unitPrice: Number(item.unitPrice) || 0,
        })),
      });
      if (updated) {
        setEditDialogOpen(false);
        setEditingInvoiceId(null);
        loadData();
      } else {
        setEditError("Failed to update invoice.");
      }
    } catch (err: any) {
      setEditError(err?.response?.data?.message || "Failed to update invoice.");
    } finally {
      setSubmittingEdit(false);
    }
  };

  const handleOpenDelete = (inv: InvoiceItem) => {
    setDeletingInvoiceId(inv.id);
    setDeletingInvoiceNumber(inv.invoiceNumber);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingInvoiceId) return;
    setDeletingInvoice(true);
    try {
      const success = await invoiceApi.deleteInvoice(deletingInvoiceId);
      if (success) {
        setDeleteDialogOpen(false);
        setDeletingInvoiceId(null);
        loadData();
      } else {
        alert("Failed to delete invoice.");
      }
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to delete invoice.");
    } finally {
      setDeletingInvoice(false);
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [resInv, resCust, resProj, resDash, resTpl, resFx] = await Promise.allSettled([
        invoiceApi.getInvoices(page, rowsPerPage),
        customerService.getAllCustomers().catch(() => []),
        projectApi.getProjects(0, 50).catch(() => ({ content: [], totalElements: 0 })),
        invoiceApi.getDashboard().catch(() => null),
        invoiceApi.getTemplate().catch(() => null),
        invoiceApi.getExchangeRates().catch(() => null),
      ]);

      if (resInv.status === "fulfilled" && resInv.value) {
        setInvoices(resInv.value.content || []);
        setTotalElements(resInv.value.totalElements || 0);
      }
      if (resCust.status === "fulfilled" && resCust.value) {
        setCustomers(Array.isArray(resCust.value) ? resCust.value : []);
      }
      if (resProj.status === "fulfilled" && resProj.value) {
        setProjects(resProj.value.content || []);
      }
      if (resDash.status === "fulfilled" && resDash.value) {
        setDashboardStats(resDash.value);
      }
      if (resTpl.status === "fulfilled" && resTpl.value) {
        setInvoiceTemplate(resTpl.value);
      }
      if (resFx.status === "fulfilled" && resFx.value?.ratesToInr) {
        setFxRates(resFx.value.ratesToInr);
      }
    } catch (err) {
      console.error("Failed to load invoices data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [page, rowsPerPage]);

  const fallbackTotalBilling = invoices.reduce((sum, i) => sum + (Number(i.totalAmount) || 0), 0);
  const fallbackTotalPaid = invoices.reduce((sum, i) => {
    if (String(i.status).toUpperCase() === "PAID") return sum + (Number(i.paidAmount) || Number(i.totalAmount) || 0);
    return sum + (Number(i.paidAmount) || 0);
  }, 0);
  const fallbackTotalPending = invoices.reduce((sum, i) => {
    if (String(i.status).toUpperCase() === "PAID") return sum;
    const pending = i.pendingAmount !== undefined && i.pendingAmount !== null
      ? Number(i.pendingAmount)
      : Math.max(0, (Number(i.totalAmount) || 0) - (Number(i.paidAmount) || 0));
    return sum + (pending > 0 ? pending : 0);
  }, 0);

  const totalBilling = dashboardStats && dashboardStats.totalAmount > 0
    ? dashboardStats.totalAmount
    : fallbackTotalBilling;

  const totalPaid = dashboardStats && (dashboardStats.paidAmount > 0 || dashboardStats.totalAmount > 0)
    ? dashboardStats.paidAmount
    : fallbackTotalPaid;

  const totalPending = dashboardStats && dashboardStats.pendingAmount !== undefined && dashboardStats.pendingAmount !== null
    ? dashboardStats.pendingAmount
    : fallbackTotalPending;

  const getStatusChip = (status: string) => {
    const st = (status || "").toUpperCase();
    if (st === "PAID") {
      return (
        <Chip
          icon={<CheckCircleOutlinedIcon style={{ fontSize: 14 }} />}
          label="Paid"
          size="small"
          sx={{ bgcolor: tokens.colors.success[100], color: tokens.colors.success[700], fontWeight: 700 }}
        />
      );
    }
    if (st === "PARTIALLY_PAID") {
      return (
        <Chip
          label="Partially Paid"
          size="small"
          sx={{ bgcolor: tokens.colors.primary[50], color: tokens.colors.primary.main, fontWeight: 700 }}
        />
      );
    }
    if (st === "PENDING" || st === "SENT") {
      return (
        <Chip
          icon={<HourglassTopOutlinedIcon style={{ fontSize: 14 }} />}
          label="Pending"
          size="small"
          sx={{ bgcolor: tokens.colors.warning[100], color: tokens.colors.warning[700], fontWeight: 700 }}
        />
      );
    }
    if (st === "OVERDUE") {
      return (
        <Chip
          label="Overdue"
          size="small"
          sx={{ bgcolor: tokens.colors.error[50], color: tokens.colors.error.main, fontWeight: 700 }}
        />
      );
    }
    return (
      <Chip
        label={status || "Draft"}
        size="small"
        sx={{ bgcolor: tokens.colors.secondary[200], color: tokens.colors.secondary[800], fontWeight: 600 }}
      />
    );
  };

  // Add Item to Invoice
  const handleAddItem = () => {
    setInvoiceItems((prev) => [...prev, { itemName: "", description: "", quantity: 1, unitPrice: 0 }]);
  };

  const handleRemoveItem = (index: number) => {
    setInvoiceItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    setInvoiceItems((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const invoiceSubtotal = invoiceItems.reduce((acc, it) => acc + (Number(it.quantity) || 0) * (Number(it.unitPrice) || 0), 0);
  const invoiceTotal = Math.max(0, invoiceSubtotal + (Number(taxAmount) || 0) - (Number(discountAmount) || 0));

  const handleCustomerSelect = (custIdVal: string | number) => {
    const cId = custIdVal ? Number(custIdVal) : "";
    setSelectedCustomerId(cId);
    if (cId && !selectedProjectId) {
      const cust = customers.find((c) => c.id === cId);
      if (cust?.preferredCurrency) {
        setInvoiceCurrency(cust.preferredCurrency.toUpperCase());
      } else if (cust?.country) {
        setInvoiceCurrency(cust.country.trim().toLowerCase() === "india" ? "INR" : "USD");
      }
    }
  };

  const handleProjectSelect = (projIdVal: string | number) => {
    const pId = projIdVal ? Number(projIdVal) : "";
    setSelectedProjectId(pId);
    if (!pId) {
      setSelectedProjectBilling(null);
      return;
    }
    const proj = projects.find((p) => p.id === pId);
    if (proj) {
      const cId = proj.customerId || proj.customer?.id;
      if (cId && !selectedCustomerId) {
        setSelectedCustomerId(cId);
      }
      const cust = customers.find((c) => c.id === (cId || selectedCustomerId));
      const resolvedCur =
        proj.currency ||
        cust?.preferredCurrency ||
        (cust?.country && cust.country.trim().toLowerCase() !== "india" ? "USD" : "INR");
      setInvoiceCurrency(resolvedCur.toUpperCase());
      if (invoiceItems.length === 1 && (Number(invoiceItems[0].unitPrice) || 0) === 0) {
        setInvoiceItems([
          {
            itemName: `${proj.projectName} — Milestone Deliverables`,
            description: proj.description || `Milestone deliverables, engineering work, and deployment for ${proj.projectName} (${proj.projectCode}).`,
            quantity: 1,
            unitPrice: proj.budget ? Math.round(proj.budget * 0.5) : 0,
          },
        ]);
      }
      setLoadingProjectBilling(true);
      http.get(`/api/v1/projects/${pId}/billing`)
        .then((res: any) => setSelectedProjectBilling(res.data?.data || null))
        .catch(() => setSelectedProjectBilling(null))
        .finally(() => setLoadingProjectBilling(false));
    }
  };

  const handleCreateInvoiceSubmit = async () => {
    if (!selectedCustomerId) {
      alert("Please select a customer.");
      return;
    }
    if (invoiceItems.length === 0 || invoiceItems.some((i) => !i.itemName.trim() || Number(i.unitPrice) <= 0)) {
      alert("Please ensure all items have a name and a positive unit price.");
      return;
    }

    setSubmittingInvoice(true);
    try {
      const res = await invoiceApi.createInvoice({
        customerId: Number(selectedCustomerId),
        projectId: selectedProjectId ? Number(selectedProjectId) : undefined,
        currency: invoiceCurrency,
        exchangeRateToInr:
          invoiceCurrency !== "INR" && invoiceCustomRate && Number(invoiceCustomRate) > 0
            ? Number(invoiceCustomRate)
            : undefined,
        issueDate: issueDate || undefined,
        dueDate: dueDate || undefined,
        items: invoiceItems,
        taxAmount: Number(taxAmount) || 0,
        discountAmount: Number(discountAmount) || 0,
        notes,
      });
      if (res) {
        setCreateSuccessMsg("Invoice created successfully!");
        loadData();
        setTimeout(() => {
          setCreateDialogOpen(false);
          setCreateSuccessMsg(null);
          // reset fields
          setSelectedCustomerId("");
          setSelectedProjectId("");
          setInvoiceItems([{ itemName: "Deliverables", description: "", quantity: 1, unitPrice: 0 }]);
          setTaxAmount(0);
          setDiscountAmount(0);
          setNotes("");
        }, 1500);
      }
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to create invoice.");
    } finally {
      setSubmittingInvoice(false);
    }
  };

  const handleOpenRecordPayment = (inv: InvoiceItem) => {
    setPaymentInvoice(inv);
    setPaymentAmount(inv.pendingAmount || 0);
    setPaymentMethod("BANK_TRANSFER");
    setPaymentRef("");
    setPaymentNotes("");
    setPaymentDialogOpen(true);
  };

  const handleRecordPaymentSubmit = async () => {
    if (!paymentInvoice) return;
    if (Number(paymentAmount) <= 0) {
      alert("Please enter a valid payment amount.");
      return;
    }
    setSubmittingPayment(true);
    try {
      await invoiceApi.recordPayment(paymentInvoice.id, {
        amount: Number(paymentAmount),
        paymentMethod,
        referenceNumber: paymentRef,
        notes: paymentNotes,
      });
      loadData();
      setPaymentDialogOpen(false);
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to record payment.");
    } finally {
      setSubmittingPayment(false);
    }
  };

  // Filter projects by customer if customer selected
  const availableProjects = selectedCustomerId
    ? projects.filter((p) => p.customerId === Number(selectedCustomerId) || p.customer?.id === Number(selectedCustomerId))
    : projects;

  return (
    <Box sx={{ p: { xs: 2.5, md: 4 } }}>
      {/* Page Header */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4, flexWrap: "wrap", gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} color={tokens.colors.secondary[900]} gutterBottom>
            Invoices & Billing Hub
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage customer invoicing, project milestone billings, and payment settlements.
          </Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadData}
            disabled={loading}
            sx={{ fontWeight: "bold", px: 2, py: 1 }}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setCreateDialogOpen(true)}
            sx={{ fontWeight: "bold", px: 2.5, py: 1 }}
          >
            Create New Invoice
          </Button>
        </Box>
      </Box>

      {/* Summary KPI Cards */}
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: 3, mb: 4 }}>
        <Card sx={{ borderRadius: tokens.borderRadius.lg, border: `1px solid ${tokens.colors.secondary[200]}` }}>
          <CardContent sx={{ p: 3, display: "flex", alignItems: "center", gap: 2 }}>
            <Box sx={{ p: 1.5, borderRadius: tokens.borderRadius.md, bgcolor: tokens.colors.primary[50], color: tokens.colors.primary.main }}>
              <AccountBalanceWalletOutlinedIcon fontSize="large" />
            </Box>
            <Box>
              <Typography variant="caption" fontWeight={700} color="text.secondary" textTransform="uppercase">
                Total Invoiced (INR)
              </Typography>
              <Typography variant="h5" fontWeight={800} color={tokens.colors.secondary[900]}>
                {formatCurrency(totalBilling, "INR")}
              </Typography>
            </Box>
          </CardContent>
        </Card>

        <Card sx={{ borderRadius: tokens.borderRadius.lg, border: `1px solid ${tokens.colors.secondary[200]}` }}>
          <CardContent sx={{ p: 3, display: "flex", alignItems: "center", gap: 2 }}>
            <Box sx={{ p: 1.5, borderRadius: tokens.borderRadius.md, bgcolor: tokens.colors.success[50], color: tokens.colors.success.main }}>
              <CheckCircleOutlinedIcon fontSize="large" />
            </Box>
            <Box>
              <Typography variant="caption" fontWeight={700} color="text.secondary" textTransform="uppercase">
                Total Paid (INR)
              </Typography>
              <Typography variant="h5" fontWeight={800} color={tokens.colors.success[700]}>
                {formatCurrency(totalPaid, "INR")}
              </Typography>
            </Box>
          </CardContent>
        </Card>

        <Card sx={{ borderRadius: tokens.borderRadius.lg, border: `1px solid ${tokens.colors.secondary[200]}` }}>
          <CardContent sx={{ p: 3, display: "flex", alignItems: "center", gap: 2 }}>
            <Box sx={{ p: 1.5, borderRadius: tokens.borderRadius.md, bgcolor: tokens.colors.warning[50], color: tokens.colors.warning.main }}>
              <HourglassTopOutlinedIcon fontSize="large" />
            </Box>
            <Box>
              <Typography variant="caption" fontWeight={700} color="text.secondary" textTransform="uppercase">
                Pending Balance (INR)
              </Typography>
              <Typography variant="h5" fontWeight={800} color={tokens.colors.warning[700]}>
                {formatCurrency(totalPending, "INR")}
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Invoice Table */}
      {loading ? (
        <Box sx={{ py: 6, textAlign: "center" }}>
          <BrandLoader message="Loading invoices & billing history..." size="medium" />
        </Box>
      ) : invoices.length === 0 ? (
        <Card sx={{ borderRadius: tokens.borderRadius.lg, border: `1px solid ${tokens.colors.secondary[200]}`, p: 6, textAlign: "center" }}>
          <ReceiptLongOutlinedIcon sx={{ fontSize: 56, color: tokens.colors.secondary[300], mb: 2 }} />
          <Typography variant="h6" fontWeight={700} color={tokens.colors.secondary[800]} gutterBottom>
            No Invoices Found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            You do not have any invoices generated yet, or they may be loading from the server.
          </Typography>
          <Box sx={{ display: "flex", gap: 2, justifyContent: "center" }}>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={loadData}
              disabled={loading}
              sx={{ fontWeight: "bold" }}
            >
              Refresh Invoices
            </Button>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setCreateDialogOpen(true)}
              sx={{ fontWeight: "bold" }}
            >
              Create New Invoice
            </Button>
          </Box>
        </Card>
      ) : (
        <Card sx={{ borderRadius: tokens.borderRadius.lg, border: `1px solid ${tokens.colors.secondary[200]}`, overflow: "hidden" }}>
          <TableContainer>
            <Table>
              <TableHead sx={{ bgcolor: tokens.colors.secondary[50] }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Invoice #</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Customer / Company</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Project</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Issue Date</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Due Date</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Total Billed</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Paid</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Pending Due</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 700, textAlign: "right" }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {invoices.map((invoice) => (
                  <TableRow key={invoice.id} hover sx={{ "&:last-child td, &:last-child th": { border: 0 } }}>
                    <TableCell sx={{ fontWeight: 700, color: tokens.colors.primary.main }}>
                      {invoice.invoiceNumber}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>
                      {invoice.customerCompanyName ||
                        invoice.customerName ||
                        invoice.customer?.companyName ||
                        invoice.customer?.contactPerson ||
                        "Direct Client"}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 500, color: "text.secondary" }}>
                      {invoice.projectName ||
                        invoice.project?.projectName ||
                        "General Service"}
                    </TableCell>
                    <TableCell color="text.secondary">
                      {invoice.issueDate ? new Date(invoice.issueDate).toLocaleDateString() : "—"}
                    </TableCell>
                    <TableCell color="text.secondary">
                      {invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : "—"}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>
                      {formatCurrency(invoice.totalAmount || 0, invoice.currency || "INR")}
                      {(invoice.currency || "INR").toUpperCase() !== "INR" && invoice.inrTotalAmount != null && (
                        <Typography variant="caption" color="text.secondary" display="block">
                          ≈ {formatCurrency(invoice.inrTotalAmount, "INR")}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell sx={{ color: tokens.colors.success[700], fontWeight: 600 }}>
                      {formatCurrency(invoice.paidAmount || 0, invoice.currency || "INR")}
                    </TableCell>
                    <TableCell sx={{ color: (invoice.pendingAmount || 0) > 0 ? tokens.colors.warning[700] : "text.secondary", fontWeight: 600 }}>
                      {formatCurrency(invoice.pendingAmount || 0, invoice.currency || "INR")}
                    </TableCell>
                    <TableCell>{getStatusChip(invoice.status)}</TableCell>
                    <TableCell sx={{ textAlign: "right" }}>
                      <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end", alignItems: "center" }}>
                        {invoice.status !== "PAID" && (
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<PaymentOutlinedIcon />}
                            onClick={() => handleOpenRecordPayment(invoice)}
                            sx={{ fontWeight: "bold" }}
                          >
                            Record Payment
                          </Button>
                        )}
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<VisibilityOutlinedIcon />}
                          onClick={() => handleOpenPreview(invoice)}
                          sx={{ fontWeight: "bold" }}
                        >
                          View / Print
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<EditNoteOutlinedIcon />}
                          onClick={() => handleOpenEdit(invoice)}
                          sx={{ fontWeight: "bold" }}
                        >
                          Edit
                        </Button>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleOpenDelete(invoice)}
                          title="Delete Invoice"
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            count={totalElements}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
            rowsPerPageOptions={[10, 20, 50, 100]}
          />
        </Card>
      )}

      {/* Create New Invoice Dialog */}
      <Dialog
        open={createDialogOpen}
        onClose={() => !submittingInvoice && setCreateDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: "bold" }}>
          Create & Issue New Invoice
        </DialogTitle>
        <DialogContent dividers sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
          {createSuccessMsg && <Alert severity="success">{createSuccessMsg}</Alert>}

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2 }}>
            <TextField
              select
              label="Select Customer"
              required
              fullWidth
              size="small"
              value={selectedCustomerId}
              onChange={(e) => handleCustomerSelect(e.target.value)}
            >
              {customers.map((c) => (
                <MenuItem key={c.id} value={c.id}>
                  {c.companyName} {c.contactPerson ? `(${c.contactPerson})` : ""}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              label="Associated Project (Optional)"
              fullWidth
              size="small"
              value={selectedProjectId}
              onChange={(e) => handleProjectSelect(e.target.value)}
            >
              <MenuItem value="">None / General Billing</MenuItem>
              {availableProjects.map((p) => (
                <MenuItem key={p.id} value={p.id}>
                  {p.projectName} ({p.projectCode})
                </MenuItem>
              ))}
            </TextField>
          </Box>

          {/* Project Billing & Contract Info Snapshot */}
          {Boolean(selectedProjectId) && (
            <Box
              sx={{
                p: 2,
                borderRadius: `${tokens.borderRadius.md}px`,
                bgcolor: "#f8fafc",
                border: "1px solid #cbd5e1",
                display: "flex",
                flexDirection: "column",
                gap: 1.5,
              }}
            >
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
                <Typography variant="subtitle2" fontWeight={800} color={tokens.colors.primary[700]}>
                  Project Billing Context: {projects.find((p) => p.id === Number(selectedProjectId))?.projectName} {loadingProjectBilling ? "(Loading...)" : ""}
                </Typography>
                <Chip
                  label={projects.find((p) => p.id === Number(selectedProjectId))?.status || "IN_PROGRESS"}
                  size="small"
                  color="primary"
                  sx={{ fontWeight: 700, fontSize: "0.72rem" }}
                />
              </Box>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(4, 1fr)" }, gap: 1.5, textAlign: "center" }}>
                <Box sx={{ p: 1, bgcolor: "#ffffff", borderRadius: 1, border: "1px solid #e2e8f0" }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={700}>CONTRACT BUDGET</Typography>
                  <Typography variant="body2" fontWeight={800}>
                    {formatCurrency(selectedProjectBilling?.budget ?? projects.find((p) => p.id === Number(selectedProjectId))?.budget ?? 0, selectedProjectBilling?.currency || invoiceCurrency)}
                  </Typography>
                </Box>
                <Box sx={{ p: 1, bgcolor: "#ffffff", borderRadius: 1, border: "1px solid #e2e8f0" }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={700}>TOTAL BILLED</Typography>
                  <Typography variant="body2" fontWeight={800} color={tokens.colors.primary.main}>
                    {formatCurrency(selectedProjectBilling?.totalBilled || 0, selectedProjectBilling?.currency || invoiceCurrency)}
                  </Typography>
                </Box>
                <Box sx={{ p: 1, bgcolor: "#ffffff", borderRadius: 1, border: "1px solid #e2e8f0" }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={700}>TOTAL PAID</Typography>
                  <Typography variant="body2" fontWeight={800} color={tokens.colors.success[700]}>
                    {formatCurrency(selectedProjectBilling?.totalPaid || 0, selectedProjectBilling?.currency || invoiceCurrency)}
                  </Typography>
                </Box>
                <Box sx={{ p: 1, bgcolor: "#ffffff", borderRadius: 1, border: "1px solid #e2e8f0" }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={700}>UNBILLED BALANCE</Typography>
                  <Typography variant="body2" fontWeight={800} color={tokens.colors.warning[700]}>
                    {formatCurrency(selectedProjectBilling?.unbilledContractAmount ?? Math.max(0, (projects.find((p) => p.id === Number(selectedProjectId))?.budget || 0) - (selectedProjectBilling?.totalBilled || 0)), selectedProjectBilling?.currency || invoiceCurrency)}
                  </Typography>
                </Box>
              </Box>
            </Box>
          )}

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: invoiceCurrency !== "INR" ? "1fr 1fr 1fr 1fr" : "1fr 1fr 1fr" }, gap: 2 }}>
            <TextField
              select
              label="Invoice Currency"
              size="small"
              value={invoiceCurrency}
              onChange={(e) => {
                const nextCur = e.target.value;
                setInvoiceCurrency(nextCur);
                setInvoiceCustomRate(nextCur !== "INR" && fxRates[nextCur] ? String(fxRates[nextCur]) : "");
              }}
            >
              {CURRENCY_OPTIONS.map((c) => (
                <MenuItem key={c.code} value={c.code}>
                  {c.label}
                </MenuItem>
              ))}
            </TextField>
            {invoiceCurrency !== "INR" && (
              <TextField
                label={`1 ${invoiceCurrency} = INR`}
                type="number"
                size="small"
                inputProps={{ step: "0.01", min: "0.01" }}
                placeholder={String(fxRates[invoiceCurrency] || 85)}
                value={invoiceCustomRate}
                onChange={(e) => setInvoiceCustomRate(e.target.value)}
                helperText="Locks historical rate on issue"
              />
            )}
            <TextField
              label="Issue Date"
              type="date"
              size="small"
              InputLabelProps={{ shrink: true }}
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
            />
            <TextField
              label="Due Date"
              type="date"
              size="small"
              InputLabelProps={{ shrink: true }}
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </Box>

          <Typography variant="subtitle2" fontWeight="bold">
            Invoice Items
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
            {invoiceItems.map((item, idx) => (
              <Box key={idx} sx={{ display: "flex", gap: 1, alignItems: "center", p: 1.5, border: 1, borderColor: "divider", borderRadius: 2 }}>
                <TextField
                  label="Item / Service Name"
                  size="small"
                  value={item.itemName}
                  onChange={(e) => handleItemChange(idx, "itemName", e.target.value)}
                  sx={{ flex: 2 }}
                />
                <TextField
                  label="Description"
                  size="small"
                  value={item.description}
                  onChange={(e) => handleItemChange(idx, "description", e.target.value)}
                  sx={{ flex: 2 }}
                />
                <TextField
                  label="Qty"
                  type="number"
                  size="small"
                  value={item.quantity}
                  onChange={(e) => handleItemChange(idx, "quantity", Number(e.target.value))}
                  sx={{ width: 90 }}
                />
                <TextField
                  label={`Unit Price (${getCurrencySymbol(invoiceCurrency).trim()})`}
                  type="number"
                  size="small"
                  value={item.unitPrice}
                  onChange={(e) => handleItemChange(idx, "unitPrice", Number(e.target.value))}
                  sx={{ width: 120 }}
                />
                <Typography variant="body2" fontWeight="bold" sx={{ width: 110, textAlign: "right" }}>
                  {formatCurrency((Number(item.quantity) || 0) * (Number(item.unitPrice) || 0), invoiceCurrency)}
                </Typography>
                <IconButton size="small" color="error" onClick={() => handleRemoveItem(idx)} disabled={invoiceItems.length === 1}>
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              </Box>
            ))}
            <Button startIcon={<AddIcon />} onClick={handleAddItem} sx={{ alignSelf: "flex-start", fontWeight: "bold" }}>
              Add Item
            </Button>
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
            <TextField
              label={`Tax Amount (${getCurrencySymbol(invoiceCurrency).trim()})`}
              type="number"
              size="small"
              value={taxAmount}
              onChange={(e) => setTaxAmount(Number(e.target.value))}
            />
            <TextField
              label={`Discount Amount (${getCurrencySymbol(invoiceCurrency).trim()})`}
              type="number"
              size="small"
              value={discountAmount}
              onChange={(e) => setDiscountAmount(Number(e.target.value))}
            />
          </Box>

          <TextField
            label="Payment Instructions / Notes"
            multiline
            rows={2}
            fullWidth
            size="small"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <Box sx={{ p: 2, bgcolor: tokens.colors.primary[50], borderRadius: 2, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
            <Box>
              <Typography variant="subtitle1" fontWeight="bold" color={tokens.colors.primary.main}>
                Total Invoice Amount ({invoiceCurrency})
              </Typography>
              {invoiceCurrency !== "INR" && (
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  Consolidated INR Equivalent: ≈ {formatCurrency(invoiceTotal * (Number(invoiceCustomRate) || fxRates[invoiceCurrency] || 85), "INR")}
                </Typography>
              )}
            </Box>
            <Typography variant="h5" fontWeight="bold" color={tokens.colors.primary.main}>
              {formatCurrency(invoiceTotal, invoiceCurrency)}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setCreateDialogOpen(false)} disabled={submittingInvoice}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleCreateInvoiceSubmit}
            disabled={submittingInvoice || !selectedCustomerId || invoiceTotal <= 0}
            startIcon={submittingInvoice ? <CircularProgress size={16} /> : <ReceiptLongOutlinedIcon />}
            sx={{ fontWeight: "bold" }}
          >
            {submittingInvoice ? "Generating..." : "Generate Invoice"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Record Payment Dialog */}
      <Dialog
        open={paymentDialogOpen}
        onClose={() => !submittingPayment && setPaymentDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: "bold" }}>
          Record Payment for Invoice {paymentInvoice?.invoiceNumber}
        </DialogTitle>
        <DialogContent dividers sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Box sx={{ p: 2, bgcolor: "action.hover", borderRadius: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Total Invoice: <strong>{formatCurrency(paymentInvoice?.totalAmount || 0, paymentInvoice?.currency || "INR")}</strong>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Already Paid: <strong>{formatCurrency(paymentInvoice?.paidAmount || 0, paymentInvoice?.currency || "INR")}</strong>
            </Typography>
            <Typography variant="body2" fontWeight="bold" color="warning.main">
              Pending Balance: {formatCurrency(paymentInvoice?.pendingAmount || 0, paymentInvoice?.currency || "INR")}
            </Typography>
          </Box>

          <TextField
            label={`Payment Amount (${paymentInvoice?.currency || "INR"})`}
            type="number"
            fullWidth
            size="small"
            value={paymentAmount}
            onChange={(e) => setPaymentAmount(Number(e.target.value))}
          />

          <TextField
            select
            label="Payment Method"
            fullWidth
            size="small"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
          >
            <MenuItem value="BANK_TRANSFER">Bank Wire / NEFT / IMPS</MenuItem>
            <MenuItem value="CREDIT_CARD">Credit / Debit Card</MenuItem>
            <MenuItem value="UPI">UPI / Digital Wallet</MenuItem>
            <MenuItem value="CASH">Cash</MenuItem>
            <MenuItem value="CHEQUE">Cheque</MenuItem>
          </TextField>

          <TextField
            label="Transaction / Reference Number"
            fullWidth
            size="small"
            placeholder="e.g. UTR / Reference ID"
            value={paymentRef}
            onChange={(e) => setPaymentRef(e.target.value)}
          />

          <TextField
            label="Notes"
            multiline
            rows={2}
            fullWidth
            size="small"
            value={paymentNotes}
            onChange={(e) => setPaymentNotes(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setPaymentDialogOpen(false)} disabled={submittingPayment}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleRecordPaymentSubmit}
            disabled={submittingPayment || paymentAmount <= 0}
            startIcon={submittingPayment ? <CircularProgress size={16} /> : <PaymentOutlinedIcon />}
            sx={{ fontWeight: "bold" }}
          >
            {submittingPayment ? "Recording..." : "Confirm & Apply Payment"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Invoice Dialog */}
      <Dialog
        open={editDialogOpen}
        onClose={() => !submittingEdit && setEditDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: "bold" }}>
          Edit Invoice {editingInvoiceNumber}
        </DialogTitle>
        <DialogContent dividers sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
          {editError && <Alert severity="error">{editError}</Alert>}

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: editCurrency !== "INR" ? "1fr 1fr 1fr 1fr" : "1fr 1fr 1fr" }, gap: 2 }}>
            <TextField
              select
              label="Invoice Status"
              fullWidth
              size="small"
              value={editStatus}
              onChange={(e) => setEditStatus(e.target.value)}
            >
              <MenuItem value="DRAFT">Draft</MenuItem>
              <MenuItem value="SENT">Sent</MenuItem>
              <MenuItem value="PENDING">Pending</MenuItem>
              <MenuItem value="PARTIALLY_PAID">Partially Paid</MenuItem>
              <MenuItem value="PAID">Paid</MenuItem>
              <MenuItem value="OVERDUE">Overdue</MenuItem>
              <MenuItem value="CANCELLED">Cancelled</MenuItem>
            </TextField>

            <TextField
              select
              label="Currency"
              fullWidth
              size="small"
              value={editCurrency}
              onChange={(e) => {
                const nextCur = e.target.value;
                setEditCurrency(nextCur);
                setEditCustomRate(nextCur !== "INR" && fxRates[nextCur] ? String(fxRates[nextCur]) : "");
              }}
            >
              {CURRENCY_OPTIONS.map((c) => (
                <MenuItem key={c.code} value={c.code}>
                  {c.label}
                </MenuItem>
              ))}
            </TextField>

            {editCurrency !== "INR" && (
              <TextField
                label={`1 ${editCurrency} = INR`}
                type="number"
                fullWidth
                size="small"
                inputProps={{ step: "0.01", min: "0.01" }}
                value={editCustomRate}
                onChange={(e) => setEditCustomRate(e.target.value)}
                helperText="Locked FX rate"
              />
            )}

            <TextField
              label={`Recorded Paid Amount (${getCurrencySymbol(editCurrency).trim()})`}
              type="number"
              fullWidth
              size="small"
              value={editPaidAmount}
              onChange={(e) => setEditPaidAmount(Number(e.target.value))}
            />
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
            <TextField
              label="Issue Date"
              type="date"
              size="small"
              InputLabelProps={{ shrink: true }}
              value={editIssueDate}
              onChange={(e) => setEditIssueDate(e.target.value)}
            />
            <TextField
              label="Due Date"
              type="date"
              size="small"
              InputLabelProps={{ shrink: true }}
              value={editDueDate}
              onChange={(e) => setEditDueDate(e.target.value)}
            />
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
            <TextField
              label={`Tax Amount (${getCurrencySymbol(editCurrency).trim()})`}
              type="number"
              size="small"
              value={editTax}
              onChange={(e) => setEditTax(Number(e.target.value))}
            />
            <TextField
              label={`Discount Amount (${getCurrencySymbol(editCurrency).trim()})`}
              type="number"
              size="small"
              value={editDiscount}
              onChange={(e) => setEditDiscount(Number(e.target.value))}
            />
          </Box>

          <Typography variant="subtitle2" fontWeight="bold">
            Invoice Line Items
          </Typography>

          {editItems.map((item, index) => (
            <Box key={index} sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
              <TextField
                placeholder="Item Description / Service"
                size="small"
                sx={{ flex: 3 }}
                value={item.itemName}
                onChange={(e) => handleEditItemChange(index, "itemName", e.target.value)}
              />
              <TextField
                placeholder="Qty"
                type="number"
                size="small"
                sx={{ flex: 1 }}
                value={item.quantity}
                onChange={(e) => handleEditItemChange(index, "quantity", Number(e.target.value))}
              />
              <TextField
                placeholder="Unit Price"
                type="number"
                size="small"
                sx={{ flex: 1.5 }}
                value={item.unitPrice}
                onChange={(e) => handleEditItemChange(index, "unitPrice", Number(e.target.value))}
              />
              <Typography variant="body2" fontWeight="bold" sx={{ minWidth: 90, textAlign: "right" }}>
                {formatCurrency((item.quantity || 0) * (item.unitPrice || 0), editCurrency)}
              </Typography>
              {editItems.length > 1 && (
                <IconButton size="small" color="error" onClick={() => handleRemoveEditItem(index)}>
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              )}
            </Box>
          ))}

          <Button
            size="small"
            startIcon={<AddIcon />}
            onClick={handleAddEditItem}
            sx={{ alignSelf: "flex-start", fontWeight: "bold" }}
          >
            Add Item
          </Button>

          <TextField
            label="Notes & Terms"
            multiline
            rows={2}
            fullWidth
            size="small"
            value={editNotes}
            onChange={(e) => setEditNotes(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setEditDialogOpen(false)} disabled={submittingEdit}>
            Cancel
          </Button>
          <Button
            variant="contained"
            disabled={submittingEdit}
            onClick={handleSaveEdit}
            sx={{ fontWeight: "bold" }}
          >
            {submittingEdit ? "Saving..." : "Save Invoice Changes"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Invoice Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => !deletingInvoice && setDeleteDialogOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: "bold", color: "error.main" }}>
          Delete Invoice
        </DialogTitle>
        <DialogContent dividers>
          <Alert severity="warning" sx={{ mb: 2 }}>
            Are you sure you want to delete invoice <strong>{deletingInvoiceNumber}</strong>?
          </Alert>
          <Typography variant="body2" color="text.secondary">
            This invoice will be permanently removed. Any associated payments will be safely unlinked.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDeleteDialogOpen(false)} disabled={deletingInvoice}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            disabled={deletingInvoice}
            onClick={handleConfirmDelete}
            sx={{ fontWeight: "bold" }}
          >
            {deletingInvoice ? "Deleting..." : "Delete Invoice"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Official Invoice Statement Preview & Print Dialog */}
      <Dialog
        open={Boolean(previewInvoice)}
        onClose={() => setPreviewInvoice(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          id: "printable-crm-invoice-modal",
          sx: {
            borderRadius: 2,
            "@media print": {
              boxShadow: "none",
              margin: 0,
              maxWidth: "100%",
              width: "100%",
            },
          },
        }}
      >
        <DialogTitle
          sx={{
            p: 2.5,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #e2e8f0",
            "@media print": { display: "none" },
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <ReceiptLongOutlinedIcon color="primary" />
            <Typography variant="h6" fontWeight="bold">
              Official Tax Invoice — {previewInvoice?.invoiceNumber}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              variant="contained"
              startIcon={<PrintOutlinedIcon />}
              onClick={() => window.print()}
              sx={{ fontWeight: "bold" }}
            >
              Print / Save PDF
            </Button>
            <Button onClick={() => setPreviewInvoice(null)}>Close</Button>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ p: { xs: 2.5, sm: 4 } }}>
          {previewInvoice && (
            <OfficialInvoiceDocument
              invoice={previewInvoice}
              template={invoiceTemplate}
              project={projects.find((p) => p.id === (previewInvoice.projectId || previewInvoice.project?.id)) || null}
              customer={customers.find((c) => c.id === (previewInvoice.customerId || previewInvoice.customer?.id)) || null}
            />
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
}
