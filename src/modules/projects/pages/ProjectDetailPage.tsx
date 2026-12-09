import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import LinearProgress from "@mui/material/LinearProgress";
import Slider from "@mui/material/Slider";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Divider from "@mui/material/Divider";
import Avatar from "@mui/material/Avatar";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Alert from "@mui/material/Alert";
import Checkbox from "@mui/material/Checkbox";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import IconButton from "@mui/material/IconButton";
import CircularProgress from "@mui/material/CircularProgress";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SendIcon from "@mui/icons-material/Send";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import TaskOutlinedIcon from "@mui/icons-material/TaskOutlined";
import ForumOutlinedIcon from "@mui/icons-material/ForumOutlined";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import EditNoteOutlinedIcon from "@mui/icons-material/EditNoteOutlined";
import AddIcon from "@mui/icons-material/Add";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import ChatOutlinedIcon from "@mui/icons-material/ChatOutlined";
import FolderSharedOutlinedIcon from "@mui/icons-material/FolderSharedOutlined";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import PaymentOutlinedIcon from "@mui/icons-material/PaymentOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import PersonAddAlt1OutlinedIcon from "@mui/icons-material/PersonAddAlt1Outlined";
import AssignmentTurnedInOutlinedIcon from "@mui/icons-material/AssignmentTurnedInOutlined";
import { http } from "@/shared/services/http";
import {
  projectApi,
  type ProjectItem,
  type ProjectMilestoneItem,
  type ProjectTaskItem,
  type ProjectCommentItem,
  type ProjectMemberItem,
} from "../api/projectApi";
import { invoiceApi, type ProjectBillingSummary, type InvoiceItem } from "@/modules/invoices/api/invoiceApi";
import { ticketService } from "@/modules/tickets/services/ticket.service";
import type { TicketResponse } from "@/modules/tickets/types/ticket.types";
import { TicketDetailsDrawer, TicketCreateDrawer } from "@/modules/tickets/components";
import { DocumentExplorer } from "@/modules/documents/components/DocumentExplorer";
import { documentService } from "@/modules/documents/services/document.service";
import type { StoredDocument } from "@/modules/documents/types/document.types";
import { BrandLoader } from "@/shared/components/ui/feedback/BrandLoader";
import { PageLayout } from "@/shared/components/ui/layout";
import { formatCurrency, getCurrencySymbol } from "@/shared/utils/formatters";
import { CURRENCY_OPTIONS } from "@/shared/constants/localization";

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [project, setProject] = useState<ProjectItem | null>(null);
  const [milestones, setMilestones] = useState<ProjectMilestoneItem[]>([]);
  const [tasks, setTasks] = useState<ProjectTaskItem[]>([]);
  const [comments, setComments] = useState<ProjectCommentItem[]>([]);
  const [projectTickets, setProjectTickets] = useState<TicketResponse[]>([]);
  const [projectDocuments, setProjectDocuments] = useState<StoredDocument[]>([]);
  const [selectedTicketId, setSelectedTicketId] = useState<number | null>(null);
  const [ticketDetailsOpen, setTicketDetailsOpen] = useState<boolean>(false);
  const [ticketCreateOpen, setTicketCreateOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  // Project Members / Team State
  const [members, setMembers] = useState<ProjectMemberItem[]>([]);
  const [memberDialogOpen, setMemberDialogOpen] = useState<boolean>(false);
  const [allEmployees, setAllEmployees] = useState<any[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | "">("");
  const [memberRole, setMemberRole] = useState<string>("Full Stack Developer");
  const [submittingMember, setSubmittingMember] = useState<boolean>(false);
  const [memberError, setMemberError] = useState<string | null>(null);

  // Super Admin Progress & Status Configuration
  const [progressVal, setProgressVal] = useState<number>(0);
  const [statusVal, setStatusVal] = useState<string>("IN_PROGRESS");
  const [updateNote, setUpdateNote] = useState<string>("");
  const [updatingProgress, setUpdatingProgress] = useState<boolean>(false);
  const [progressSuccess, setProgressSuccess] = useState<boolean>(false);

  // New Comment / Instruction State
  const [newComment, setNewComment] = useState<string>("");
  const [submittingComment, setSubmittingComment] = useState<boolean>(false);

  // Add / Edit Milestone Dialog
  const [milestoneDialogOpen, setMilestoneDialogOpen] = useState<boolean>(false);
  const [editingMilestoneId, setEditingMilestoneId] = useState<number | null>(null);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState<string>("");
  const [newMilestoneDesc, setNewMilestoneDesc] = useState<string>("");
  const [newMilestoneDate, setNewMilestoneDate] = useState<string>("");

  // Add / Edit Task Dialog
  const [taskDialogOpen, setTaskDialogOpen] = useState<boolean>(false);
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState<string>("");
  const [newTaskDesc, setNewTaskDesc] = useState<string>("");
  const [newTaskAssignee, setNewTaskAssignee] = useState<string>("");
  const [newTaskStatus, setNewTaskStatus] = useState<string>("TODO");

  // Edit Documentation Dialog
  const [docDialogOpen, setDocDialogOpen] = useState<boolean>(false);
  const [docUrl, setDocUrl] = useState<string>("");
  const [archNotes, setArchNotes] = useState<string>("");

  // Project Billing State
  const [projectBilling, setProjectBilling] = useState<ProjectBillingSummary | null>(null);
  const [invoiceDialogOpen, setInvoiceDialogOpen] = useState<boolean>(false);
  const [newInvoiceItems, setNewInvoiceItems] = useState<{ itemName: string; description: string; quantity: number; unitPrice: number }[]>([
    { itemName: "Project Milestone Phase 1 Deliverable", description: "", quantity: 1, unitPrice: 0 },
  ]);
  const [newInvoiceTax, setNewInvoiceTax] = useState<number>(0);
  const [newInvoiceDiscount, setNewInvoiceDiscount] = useState<number>(0);
  const [newInvoiceNotes, setNewInvoiceNotes] = useState<string>("");
  const [submittingInvoice, setSubmittingInvoice] = useState<boolean>(false);
  const [invoiceSuccessMsg, setInvoiceSuccessMsg] = useState<string | null>(null);

  // Record Payment Dialog State
  const [paymentDialogOpen, setPaymentDialogOpen] = useState<boolean>(false);
  const [paymentInvoice, setPaymentInvoice] = useState<InvoiceItem | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<string>("BANK_TRANSFER");
  const [paymentRef, setPaymentRef] = useState<string>("");
  const [paymentNotes, setPaymentNotes] = useState<string>("");
  const [submittingPayment, setSubmittingPayment] = useState<boolean>(false);

  // Edit Project Dialog State
  const [editProjectDialogOpen, setEditProjectDialogOpen] = useState<boolean>(false);
  const [editProjectName, setEditProjectName] = useState<string>("");
  const [editProjectCurrency, setEditProjectCurrency] = useState<string>("INR");
  const [editProjectBudget, setEditProjectBudget] = useState<number>(0);
  const [editProjectStatus, setEditProjectStatus] = useState<string>("IN_PROGRESS");
  const [editProjectPriority, setEditProjectPriority] = useState<string>("MEDIUM");
  const [editProjectStartDate, setEditProjectStartDate] = useState<string>("");
  const [editProjectEndDate, setEditProjectEndDate] = useState<string>("");
  const [editProjectBillable, setEditProjectBillable] = useState<boolean>(true);
  const [editProjectDesc, setEditProjectDesc] = useState<string>("");
  const [submittingProjectEdit, setSubmittingProjectEdit] = useState<boolean>(false);
  const [projectEditError, setProjectEditError] = useState<string | null>(null);

  // Delete Project Dialog State
  const [deleteProjectDialogOpen, setDeleteProjectDialogOpen] = useState<boolean>(false);
  const [deletingProject, setDeletingProject] = useState<boolean>(false);

  // Edit Invoice Dialog State
  const [editInvoiceDialogOpen, setEditInvoiceDialogOpen] = useState<boolean>(false);
  const [editingInvoiceId, setEditingInvoiceId] = useState<number | null>(null);
  const [editingInvoiceNumber, setEditingInvoiceNumber] = useState<string>("");
  const [editInvoiceStatus, setEditInvoiceStatus] = useState<string>("DRAFT");
  const [editInvoiceCurrency, setEditInvoiceCurrency] = useState<string>("INR");
  const [editInvoicePaidAmount, setEditInvoicePaidAmount] = useState<number>(0);
  const [editInvoiceIssueDate, setEditInvoiceIssueDate] = useState<string>("");
  const [editInvoiceDueDate, setEditInvoiceDueDate] = useState<string>("");
  const [editInvoiceNotes, setEditInvoiceNotes] = useState<string>("");
  const [editInvoiceTax, setEditInvoiceTax] = useState<number>(0);
  const [editInvoiceDiscount, setEditInvoiceDiscount] = useState<number>(0);
  const [editInvoiceItems, setEditInvoiceItems] = useState<{ itemName: string; description: string; quantity: number; unitPrice: number }[]>([]);
  const [submittingInvoiceEdit, setSubmittingInvoiceEdit] = useState<boolean>(false);
  const [editInvoiceError, setEditInvoiceError] = useState<string | null>(null);

  // Delete Invoice State
  const [deleteInvoiceDialogOpen, setDeleteInvoiceDialogOpen] = useState<boolean>(false);
  const [deletingInvoiceId, setDeletingInvoiceId] = useState<number | null>(null);
  const [deletingInvoiceNumber, setDeletingInvoiceNumber] = useState<string>("");
  const [deletingInvoice, setDeletingInvoice] = useState<boolean>(false);

  // Payment Submission Review State
  const [selectedSubmissionForReview, setSelectedSubmissionForReview] = useState<any | null>(null);
  const [reviewSubmissionOpen, setReviewSubmissionOpen] = useState<boolean>(false);
  const [reviewStatus, setReviewStatus] = useState<"APPROVED" | "REJECTED">("APPROVED");
  const [reviewNotes, setReviewNotes] = useState<string>("");
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);
  const [reviewSuccessMsg, setReviewSuccessMsg] = useState<string | null>(null);
  const [projectWorkLogs, setProjectWorkLogs] = useState<any[]>([]);

  const handleOpenEditProject = () => {
    if (!project) return;
    setEditProjectName(project.projectName || "");
    setEditProjectCurrency((projectBilling?.currency || project.currency || "INR").toUpperCase());
    setEditProjectBudget(project.budget || 0);
    setEditProjectStatus(project.status || "IN_PROGRESS");
    setEditProjectPriority(project.priority || "MEDIUM");
    setEditProjectStartDate(project.startDate ? project.startDate.split("T")[0] : "");
    setEditProjectEndDate(project.expectedEndDate ? project.expectedEndDate.split("T")[0] : "");
    setEditProjectBillable(project.billable !== undefined ? project.billable : true);
    setEditProjectDesc(project.description || "");
    setProjectEditError(null);
    setEditProjectDialogOpen(true);
  };

  const handleSaveEditProject = async () => {
    if (!id || !editProjectName.trim()) {
      setProjectEditError("Please provide a valid project title.");
      return;
    }
    setSubmittingProjectEdit(true);
    setProjectEditError(null);
    try {
      const updated = await projectApi.updateProject(id, {
        projectName: editProjectName.trim(),
        currency: editProjectCurrency,
        budget: Number(editProjectBudget) || 0,
        status: editProjectStatus,
        priority: editProjectPriority,
        startDate: editProjectStartDate || undefined,
        expectedEndDate: editProjectEndDate || undefined,
        billable: editProjectBillable,
        description: editProjectDesc.trim(),
      });
      if (updated) {
        setProject(updated);
        setEditProjectDialogOpen(false);
        loadData();
      } else {
        setProjectEditError("Failed to update project. Please verify inputs.");
      }
    } catch (err: any) {
      setProjectEditError(err?.response?.data?.message || "Failed to update project.");
    } finally {
      setSubmittingProjectEdit(false);
    }
  };

  const handleConfirmDeleteProject = async () => {
    if (!id) return;
    setDeletingProject(true);
    try {
      const success = await projectApi.deleteProject(id);
      if (success) {
        setDeleteProjectDialogOpen(false);
        navigate("/projects");
      } else {
        alert("Failed to delete project. Please check backend logs.");
      }
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to delete project.");
    } finally {
      setDeletingProject(false);
    }
  };

  const handleOpenEditInvoice = async (inv: InvoiceItem) => {
    setEditingInvoiceId(inv.id);
    setEditingInvoiceNumber(inv.invoiceNumber);
    setEditInvoiceStatus(inv.status || "DRAFT");
    const cur = (inv.currency || projectBilling?.currency || project?.currency || "INR").toUpperCase();
    setEditInvoiceCurrency(cur);
    setEditInvoicePaidAmount(inv.paidAmount || 0);
    setEditInvoiceIssueDate(inv.issueDate ? inv.issueDate.split("T")[0] : "");
    setEditInvoiceDueDate(inv.dueDate ? inv.dueDate.split("T")[0] : "");
    setEditInvoiceNotes(inv.notes || "");
    setEditInvoiceTax(inv.taxAmount || 0);
    setEditInvoiceDiscount(inv.discountAmount || 0);
    setEditInvoiceItems(
      inv.items && inv.items.length > 0
        ? inv.items.map((it) => ({
            itemName: it.itemName || "Project Deliverables / Services",
            description: it.description || "",
            quantity: Number(it.quantity) || 1,
            unitPrice: Number(it.unitPrice) || 0,
          }))
        : [{ itemName: "Project Deliverables / Services", description: "", quantity: 1, unitPrice: inv.subtotal || inv.totalAmount || 0 }]
    );
    setEditInvoiceError(null);
    setEditInvoiceDialogOpen(true);

    try {
      const full = await invoiceApi.getInvoice(inv.id);
      if (full) {
        if (full.currency) setEditInvoiceCurrency(full.currency.toUpperCase());
        setEditInvoiceTax(full.taxAmount || 0);
        setEditInvoiceDiscount(full.discountAmount || 0);
        if (full.items && full.items.length > 0) {
          setEditInvoiceItems(
            full.items.map((it) => ({
              itemName: it.itemName || "Project Deliverables / Services",
              description: it.description || "",
              quantity: Number(it.quantity) || 1,
              unitPrice: Number(it.unitPrice) || 0,
            }))
          );
        }
      }
    } catch {
      // keep preview items if fetch fails
    }
  };

  const handleAddEditInvoiceItem = () => {
    setEditInvoiceItems((prev) => [...prev, { itemName: "", description: "", quantity: 1, unitPrice: 0 }]);
  };

  const handleRemoveEditInvoiceItem = (index: number) => {
    setEditInvoiceItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleEditInvoiceItemChange = (index: number, field: string, val: any) => {
    setEditInvoiceItems((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: val };
      return next;
    });
  };

  const handleSaveEditInvoice = async () => {
    if (!editingInvoiceId) return;
    setSubmittingInvoiceEdit(true);
    setEditInvoiceError(null);
    try {
      const updated = await invoiceApi.updateInvoice(editingInvoiceId, {
        status: editInvoiceStatus,
        currency: editInvoiceCurrency,
        paidAmount: Number(editInvoicePaidAmount) || 0,
        issueDate: editInvoiceIssueDate || undefined,
        dueDate: editInvoiceDueDate || undefined,
        notes: editInvoiceNotes,
        taxAmount: Number(editInvoiceTax) || 0,
        discountAmount: Number(editInvoiceDiscount) || 0,
        items: editInvoiceItems.map((item) => ({
          itemName: item.itemName || "Service Item",
          description: item.description,
          quantity: Number(item.quantity) || 1,
          unitPrice: Number(item.unitPrice) || 0,
        })),
      });
      if (updated) {
        setEditInvoiceDialogOpen(false);
        setEditingInvoiceId(null);
        invoiceApi.getProjectBilling(id!).then(setProjectBilling);
      } else {
        setEditInvoiceError("Failed to update invoice.");
      }
    } catch (err: any) {
      setEditInvoiceError(err?.response?.data?.message || "Failed to update invoice.");
    } finally {
      setSubmittingInvoiceEdit(false);
    }
  };

  const handleOpenDeleteInvoice = (inv: InvoiceItem) => {
    setDeletingInvoiceId(inv.id);
    setDeletingInvoiceNumber(inv.invoiceNumber);
    setDeleteInvoiceDialogOpen(true);
  };

  const handleConfirmDeleteInvoice = async () => {
    if (!deletingInvoiceId) return;
    setDeletingInvoice(true);
    try {
      const success = await invoiceApi.deleteInvoice(deletingInvoiceId);
      if (success) {
        setDeleteInvoiceDialogOpen(false);
        setDeletingInvoiceId(null);
        invoiceApi.getProjectBilling(id!).then(setProjectBilling);
      } else {
        alert("Failed to delete invoice.");
      }
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to delete invoice.");
    } finally {
      setDeletingInvoice(false);
    }
  };

  const handleOpenReviewSubmission = (submission: any, status: "APPROVED" | "REJECTED") => {
    setSelectedSubmissionForReview(submission);
    setReviewStatus(status);
    setReviewNotes("");
    setReviewSubmissionOpen(true);
  };

  const handleConfirmReviewSubmission = async () => {
    if (!selectedSubmissionForReview) return;
    setSubmittingReview(true);
    try {
      await http.patch(`/api/v1/payment-submissions/${selectedSubmissionForReview.id}/review`, {
        status: reviewStatus,
        reviewNotes: reviewNotes.trim(),
      });
      setReviewSuccessMsg(
        reviewStatus === "APPROVED"
          ? "Billing accepted! An official paid invoice has been generated, payment recorded, and client remaining balance updated."
          : "Billing submission rejected."
      );
      setReviewSubmissionOpen(false);
      setSelectedSubmissionForReview(null);
      loadData();
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to review payment submission.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const loadData = async () => {
    if (!id) return;
    setLoading(true);

    try {
      const [
        projRes,
        msRes,
        taskRes,
        commentRes,
        ticketRes,
        docRes,
        billingRes,
        memberRes,
        workLogsRes,
      ] = await Promise.allSettled([
        projectApi.getProject(id),
        projectApi.getMilestones(id).catch(() => []),
        projectApi.getTasks(id).catch(() => []),
        projectApi.getComments(id).catch(() => []),
        ticketService.getTicketsByProject ? ticketService.getTicketsByProject(Number(id)).catch(() => []) : Promise.resolve([]),
        documentService.getDocuments ? documentService.getDocuments({ module: "PROJECT", referenceId: Number(id) }).catch(() => []) : Promise.resolve([]),
        invoiceApi.getProjectBilling(id),
        projectApi.getProjectMembers(id).catch(() => []),
        projectApi.getProjectWorkLogs(id).catch(() => []),
      ]);

      const projData = projRes.status === "fulfilled" ? projRes.value : null;
      const msData = msRes.status === "fulfilled" && Array.isArray(msRes.value) ? msRes.value : [];
      const taskData = taskRes.status === "fulfilled" && Array.isArray(taskRes.value) ? taskRes.value : [];
      const commentData = commentRes.status === "fulfilled" && Array.isArray(commentRes.value) ? commentRes.value : [];
      const ticketData = ticketRes.status === "fulfilled" && Array.isArray(ticketRes.value) ? ticketRes.value : [];
      const docData = docRes.status === "fulfilled" && Array.isArray(docRes.value) ? docRes.value : [];
      let billingData = billingRes.status === "fulfilled" ? billingRes.value : null;
      const memberData = memberRes.status === "fulfilled" && Array.isArray(memberRes.value) ? memberRes.value : [];
      const workLogsData = workLogsRes.status === "fulfilled" && Array.isArray(workLogsRes.value) ? workLogsRes.value : [];

      if (!billingData || !billingData.invoices || billingData.invoices.length === 0) {
        try {
          const directInvoices = await invoiceApi.getProjectInvoices(id);
          if (directInvoices && directInvoices.length > 0) {
            billingData = {
              ...(billingData || {}),
              projectId: Number(id),
              projectCode: projData?.projectCode || "",
              projectName: projData?.projectName || "",
              customerId: projData?.customerId || 0,
              customerName: projData?.customerName || "",
              customerCompanyName: projData?.customerCompanyName || "",
              budget: projData?.budget || 0,
              totalBilled: directInvoices.reduce((sum, i) => sum + (i.totalAmount || 0), 0),
              totalPaid: directInvoices.reduce((sum, i) => sum + (i.paidAmount || 0), 0),
              pendingDueOnInvoices: directInvoices.reduce((sum, i) => sum + (i.pendingAmount || 0), 0),
              remainingProjectBalance: directInvoices.reduce((sum, i) => sum + (i.pendingAmount || 0), 0),
              unbilledContractAmount: 0,
              invoices: directInvoices,
              paymentSubmissions: billingData?.paymentSubmissions || [],
            };
          }
        } catch {
          // ignore
        }
      }

      setProject(projData);
      if (projData) {
        setProgressVal(projData.progressPercentage || 0);
        setStatusVal(projData.status || "IN_PROGRESS");
        setDocUrl(projData.documentationUrl || "");
        setArchNotes(projData.architectureNotes || "");
      }
      setMilestones(msData);
      setTasks(taskData);
      setComments(commentData);
      setProjectTickets(ticketData || []);
      setProjectDocuments(docData || []);
      setProjectBilling(billingData);
      setMembers(memberData || []);
      setProjectWorkLogs(workLogsData || []);
    } catch (err) {
      console.error("Failed to load project details:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleUpdateProgressAndNotify = async () => {
    if (!id) return;
    setUpdatingProgress(true);
    const updated = await projectApi.updateProjectProgress(id, progressVal, statusVal, updateNote);
    if (updated) {
      setProject(updated);
      setProgressSuccess(true);
      setUpdateNote("");
      projectApi.getComments(id).then((c) => setComments(c));
      setTimeout(() => setProgressSuccess(false), 4000);
    }
    setUpdatingProgress(false);
  };

  const handlePostComment = async () => {
    if (!id || !newComment.trim()) return;
    setSubmittingComment(true);
    const added = await projectApi.addComment(id, {
      message: newComment.trim(),
      authorName: "Webliix Lead / Admin",
      authorRole: "ADMIN",
    });
    if (added) {
      setComments((prev) => [added, ...prev]);
      setNewComment("");
    }
    setSubmittingComment(false);
  };

  const handleToggleMilestone = async (m: ProjectMilestoneItem) => {
    if (!id) return;
    const nextCompleted = !m.completed;
    await projectApi.updateMilestone(id, m.id, { completed: nextCompleted });
    setMilestones((prev) =>
      prev.map((item) => (item.id === m.id ? { ...item, completed: nextCompleted } : item))
    );
  };

  const handleOpenAddMilestone = () => {
    setEditingMilestoneId(null);
    setNewMilestoneTitle("");
    setNewMilestoneDesc("");
    setNewMilestoneDate("");
    setMilestoneDialogOpen(true);
  };

  const handleOpenEditMilestone = (m: ProjectMilestoneItem) => {
    setEditingMilestoneId(m.id);
    setNewMilestoneTitle(m.title || m.milestoneName || "");
    setNewMilestoneDesc(m.description || "");
    setNewMilestoneDate(m.dueDate ? m.dueDate.split("T")[0] : "");
    setMilestoneDialogOpen(true);
  };

  const handleSaveMilestone = async () => {
    if (!id || !newMilestoneTitle.trim()) return;
    if (editingMilestoneId) {
      const updated = await projectApi.updateMilestone(id, editingMilestoneId, {
        title: newMilestoneTitle.trim(),
        description: newMilestoneDesc.trim(),
        dueDate: newMilestoneDate || undefined,
      });
      if (updated) {
        setMilestones((prev) => prev.map((item) => (item.id === editingMilestoneId ? updated : item)));
        setMilestoneDialogOpen(false);
      }
    } else {
      const added = await projectApi.addMilestone(id, {
        title: newMilestoneTitle.trim(),
        description: newMilestoneDesc.trim(),
        dueDate: newMilestoneDate || undefined,
      });
      if (added) {
        setMilestones((prev) => [...prev, added]);
        setMilestoneDialogOpen(false);
        setNewMilestoneTitle("");
        setNewMilestoneDesc("");
        setNewMilestoneDate("");
      }
    }
  };

  const handleDeleteMilestone = async (milestoneId: number) => {
    if (!id) return;
    if (window.confirm("Are you sure you want to delete this milestone?")) {
      const ok = await projectApi.deleteMilestone(id, milestoneId);
      if (ok) {
        setMilestones((prev) => prev.filter((item) => item.id !== milestoneId));
      } else {
        alert("Failed to delete milestone.");
      }
    }
  };

  const handleOpenAddTask = () => {
    setEditingTaskId(null);
    setNewTaskTitle("");
    setNewTaskDesc("");
    setNewTaskAssignee("");
    setNewTaskStatus("TODO");
    setTaskDialogOpen(true);
  };

  const handleOpenEditTask = (t: ProjectTaskItem) => {
    setEditingTaskId(t.id);
    setNewTaskTitle(t.title || t.taskName || "");
    setNewTaskDesc(t.description || "");
    setNewTaskAssignee(t.assignedTo || "");
    setNewTaskStatus(t.status || "TODO");
    setTaskDialogOpen(true);
  };

  const handleSaveTask = async () => {
    if (!id || !newTaskTitle.trim()) return;
    if (editingTaskId) {
      const updated = await projectApi.updateTask(id, editingTaskId, {
        title: newTaskTitle.trim(),
        description: newTaskDesc.trim(),
        assignedTo: newTaskAssignee.trim() || undefined,
        status: newTaskStatus,
      });
      if (updated) {
        setTasks((prev) => prev.map((item) => (item.id === editingTaskId ? updated : item)));
        setTaskDialogOpen(false);
      }
    } else {
      const added = await projectApi.addTask(id, {
        title: newTaskTitle.trim(),
        description: newTaskDesc.trim(),
        assignedTo: newTaskAssignee.trim() || undefined,
        status: newTaskStatus,
      });
      if (added) {
        setTasks((prev) => [...prev, added]);
        setTaskDialogOpen(false);
        setNewTaskTitle("");
        setNewTaskDesc("");
        setNewTaskAssignee("");
        setNewTaskStatus("TODO");
      }
    }
  };

  const handleDeleteTask = async (taskId: number) => {
    if (!id) return;
    if (window.confirm("Are you sure you want to delete this task?")) {
      const ok = await projectApi.deleteTask(id, taskId);
      if (ok) {
        setTasks((prev) => prev.filter((item) => item.id !== taskId));
      } else {
        alert("Failed to delete task.");
      }
    }
  };

  const handleSaveDocumentation = async () => {
    if (!id) return;
    await projectApi.updateProject(id, {
      documentationUrl: docUrl,
      architectureNotes: archNotes,
    });
    if (project) {
      setProject({ ...project, documentationUrl: docUrl, architectureNotes: archNotes });
    }
    setDocDialogOpen(false);
  };

  const handleOpenCreateInvoice = () => {
    setNewInvoiceItems([
      { itemName: "Project Milestone Deliverable", description: `Deliverable for ${project?.projectName || ""}`, quantity: 1, unitPrice: 0 },
    ]);
    setNewInvoiceTax(0);
    setNewInvoiceDiscount(0);
    setNewInvoiceNotes("");
    setInvoiceSuccessMsg(null);
    setInvoiceDialogOpen(true);
  };

  const handleAddInvoiceItem = () => {
    setNewInvoiceItems((prev) => [...prev, { itemName: "", description: "", quantity: 1, unitPrice: 0 }]);
  };

  const handleRemoveInvoiceItem = (index: number) => {
    setNewInvoiceItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleInvoiceItemChange = (index: number, field: string, value: any) => {
    setNewInvoiceItems((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const invoiceSubtotal = newInvoiceItems.reduce((acc, it) => acc + (Number(it.quantity) || 0) * (Number(it.unitPrice) || 0), 0);
  const invoiceTotal = Math.max(0, invoiceSubtotal + (Number(newInvoiceTax) || 0) - (Number(newInvoiceDiscount) || 0));

  const handleCreateInvoiceSubmit = async () => {
    if (!project) return;
    if (newInvoiceItems.length === 0 || newInvoiceItems.some((i) => !i.itemName.trim() || Number(i.unitPrice) <= 0)) {
      alert("Please ensure all items have a name and a positive unit price.");
      return;
    }
    setSubmittingInvoice(true);
    try {
      const res = await invoiceApi.createInvoice({
        projectId: Number(project.id),
        customerId: project.customerId || project.customer?.id,
        currency: (projectBilling?.currency || project.currency || "INR").toUpperCase(),
        items: newInvoiceItems,
        taxAmount: Number(newInvoiceTax) || 0,
        discountAmount: Number(newInvoiceDiscount) || 0,
        notes: newInvoiceNotes,
      });
      if (res) {
        setInvoiceSuccessMsg("Project invoice generated and billed successfully!");
        const updatedBilling = await invoiceApi.getProjectBilling(project.id);
        setProjectBilling(updatedBilling);
        setTimeout(() => {
          setInvoiceDialogOpen(false);
          setInvoiceSuccessMsg(null);
        }, 1500);
      }
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to generate project invoice.");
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
    if (!paymentInvoice || !project) return;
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
      const updatedBilling = await invoiceApi.getProjectBilling(project.id);
      setProjectBilling(updatedBilling);
      setPaymentDialogOpen(false);
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to record payment.");
    } finally {
      setSubmittingPayment(false);
    }
  };

  const handleOpenAssignMember = async () => {
    setMemberError(null);
    setSelectedEmployeeId("");
    setMemberRole("Full Stack Developer");
    setMemberDialogOpen(true);
    if (allEmployees.length === 0) {
      try {
        const res = await http.get("/api/v1/employees", { params: { page: 0, size: 100 } });
        const list = res.data?.data?.content || res.data?.data || [];
        setAllEmployees(Array.isArray(list) ? list : []);
      } catch (err) {
        console.error("Failed to load employees roster", err);
      }
    }
  };

  const handleAssignMember = async () => {
    if (!id || !selectedEmployeeId) {
      setMemberError("Please select an employee.");
      return;
    }
    setSubmittingMember(true);
    setMemberError(null);
    try {
      const res = await projectApi.addProjectMember(id, {
        employeeId: Number(selectedEmployeeId),
        roleInProject: memberRole,
        assignedDate: new Date().toISOString().split("T")[0],
      });
      if (res) {
        const updated = await projectApi.getProjectMembers(id);
        setMembers(updated);
        setMemberDialogOpen(false);
      } else {
        setMemberError("Failed to assign employee. Please verify they are not already assigned.");
      }
    } catch (e: any) {
      setMemberError(e?.response?.data?.message || "Failed to assign employee to project.");
    } finally {
      setSubmittingMember(false);
    }
  };

  const handleRemoveMember = async (memberId: number) => {
    if (!id) return;
    if (window.confirm("Are you sure you want to remove this team member from the project?")) {
      try {
        const ok = await projectApi.removeProjectMember(id, memberId);
        if (ok) {
          setMembers((prev) => prev.filter((m) => m.id !== memberId));
          const updated = await projectApi.getProjectMembers(id);
          setMembers(updated);
        } else {
          alert("Failed to remove team member from project.");
        }
      } catch (err: any) {
        alert(err?.response?.data?.message || "Failed to remove team member from project.");
      }
    }
  };

  // Structured PDF Export Function
  const handleExportPDF = () => {
    if (!project) return;
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Webliix Project Documentation - ${project.projectName}</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 40px; color: #1e293b; line-height: 1.6; }
          .header { border-bottom: 3px solid #6366f1; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: flex-end; }
          .title { font-size: 26px; font-weight: 800; color: #0f172a; margin: 0; }
          .subtitle { color: #64748b; font-size: 14px; margin-top: 5px; }
          .badge { display: inline-block; padding: 4px 12px; border-radius: 4px; font-size: 12px; font-weight: 700; background: #e0e7ff; color: #4338ca; }
          .section { margin-bottom: 30px; }
          .section-title { font-size: 16px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #4338ca; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; margin-bottom: 15px; }
          .meta-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin-bottom: 20px; }
          .meta-item { background: #f8fafc; padding: 12px; border-radius: 6px; border: 1px solid #e2e8f0; }
          .meta-label { font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; }
          .meta-value { font-size: 14px; font-weight: 700; color: #0f172a; margin-top: 2px; }
          .phase-item { padding: 12px; border-left: 4px solid #6366f1; background: #f8fafc; margin-bottom: 10px; border-radius: 0 6px 6px 0; }
          .phase-title { font-weight: 700; font-size: 14px; }
          .phase-desc { font-size: 12px; color: #64748b; margin-top: 2px; }
          .code-block { background: #0f172a; color: #f8fafc; padding: 15px; border-radius: 6px; font-family: monospace; font-size: 12px; white-space: pre-wrap; }
          .footer { margin-top: 50px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center; font-size: 12px; color: #94a3b8; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1 class="title">${project.projectName}</h1>
            <div class="subtitle">Official Project Architecture Specification & Technical Summary</div>
          </div>
          <div>
            <span class="badge">${project.projectCode || "PRJ-" + project.id}</span>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Project Overview & Metadata</div>
          <div class="meta-grid">
            <div class="meta-item">
              <div class="meta-label">Client Organization</div>
              <div class="meta-value">${project.customerName || project.customerCompanyName || "Enterprise Client"}</div>
            </div>
            <div class="meta-item">
              <div class="meta-label">Overall Completion</div>
              <div class="meta-value">${project.progressPercentage ?? 0}% (${project.status})</div>
            </div>
            <div class="meta-item">
              <div class="meta-label">Initiation Date</div>
              <div class="meta-value">${project.startDate || "N/A"}</div>
            </div>
            <div class="meta-item">
              <div class="meta-label">Expected Handover Date</div>
              <div class="meta-value">${project.expectedEndDate || "N/A"}</div>
            </div>
          </div>
          <p>${project.description || "Website and application engineering project."}</p>
        </div>

        <div class="section">
          <div class="section-title">Lifecycle Phases & Milestones</div>
          ${milestones.map((m, idx) => `
            <div class="phase-item">
              <div class="phase-title">Phase ${idx + 1}: ${m.title || m.milestoneName} ${m.completed ? "(Completed)" : "(In Progress)"}</div>
              <div class="phase-desc">${m.description || "Standard milestone phase"} - Due: ${m.dueDate || "N/A"}</div>
            </div>
          `).join("")}
        </div>

        <div class="section">
          <div class="section-title">System Architecture & Technical Specifications</div>
          <div class="code-block">${project.architectureNotes || "Standard Webliix Microservices Architecture: Spring Boot REST Backend + React Vite Single Page Client + PostgreSQL Persistence Layer."}</div>
        </div>

        <div class="footer">
          Generated automatically by Webliix Project Engine &bull; noreply@webliix.com &bull; &copy; ${new Date().getFullYear()} Webliix
        </div>
        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  if (loading) {
    return (
      <Box sx={{ py: 6, textAlign: "center" }}>
        <BrandLoader message="Loading project details, milestones & instructions..." size="medium" />
      </Box>
    );
  }

  if (!project) {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography variant="h6" color="error" gutterBottom>
          Project Not Found
        </Typography>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/projects")} sx={{ mt: 2 }}>
          Back to Projects
        </Button>
      </Box>
    );
  }

  return (
    <PageLayout
      title={project.projectName}
      subtitle={`Project Code: ${project.projectCode || `PRJ-${project.id}`} • Client: ${project.customerName || project.customerCompanyName || "Enterprise Client"}`}
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard", onClick: () => navigate("/dashboard") },
        { label: "Projects", href: "/projects", onClick: () => navigate("/projects") },
        { label: project.projectName },
      ]}
      actions={
        <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
          <Button
            variant="contained"
            color="primary"
            startIcon={<EditNoteOutlinedIcon />}
            onClick={handleOpenEditProject}
            sx={{ fontWeight: "bold" }}
          >
            Edit Project & Budget
          </Button>

          <Button
            variant="outlined"
            startIcon={<PictureAsPdfOutlinedIcon />}
            onClick={handleExportPDF}
            sx={{ fontWeight: "bold" }}
          >
            Export Project PDF
          </Button>

          <Button
            variant="outlined"
            startIcon={<EditNoteOutlinedIcon />}
            onClick={() => setDocDialogOpen(true)}
            sx={{ fontWeight: "bold" }}
          >
            Edit Documentation
          </Button>

          <Button
            variant="outlined"
            color="error"
            startIcon={<DeleteOutlineIcon />}
            onClick={() => setDeleteProjectDialogOpen(true)}
            sx={{ fontWeight: "bold" }}
          >
            Delete Project
          </Button>
        </Box>
      }
    >
      {/* Hero Header Card */}
      <Card variant="outlined" sx={{ borderRadius: 2, mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 2, mb: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Chip
                label={project.projectCode || `PRJ-${project.id}`}
                color="primary"
                sx={{ fontWeight: "bold" }}
              />
              <Typography variant="h5" fontWeight="bold">
                {project.projectName}
              </Typography>
            </Box>

            <Chip
              label={project.status || "In Progress"}
              color={project.status === "COMPLETED" ? "success" : "primary"}
              sx={{ fontWeight: "bold", px: 1 }}
            />
          </Box>

          {(project.customerName || project.customerCompanyName || project.customerEmail || project.customer?.companyName) && (
            <Box sx={{ mb: 2, p: 2, borderRadius: 2, bgcolor: "action.hover", border: 1, borderColor: "divider", display: "flex", gap: 3, flexWrap: "wrap", alignItems: "center" }}>
              <Typography variant="body2" fontWeight="bold">
                Client: {project.customerName || project.customerCompanyName || project.customer?.contactPerson || project.customer?.companyName || "N/A"}
              </Typography>
              {(project.customerEmail || project.customer?.email) && (
                <Typography variant="body2" color="text.secondary">
                  Email: {project.customerEmail || project.customer?.email}
                </Typography>
              )}
              {project.expectedEndDate && (
                <Typography variant="body2" color="text.secondary">
                  Expected Handover: {new Date(project.expectedEndDate).toLocaleDateString()}
                </Typography>
              )}
              {project.budget && (
                <Typography variant="body2" color="text.secondary">
                  Budget: ${project.budget.toLocaleString()}
                </Typography>
              )}
            </Box>
          )}

          <Typography variant="body1" color="text.secondary" sx={{ mb: 3, maxWidth: 840, lineHeight: 1.7 }}>
            {project.description || "Webliix cloud platform deliverables."}
          </Typography>

          {/* Progress Overview */}
          <Box sx={{ bgcolor: "background.paper", p: 2.5, borderRadius: 2, border: 1, borderColor: "divider" }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
              <Typography variant="subtitle2" fontWeight="bold" color="text.secondary">
                Overall Project Progress
              </Typography>
              <Typography variant="subtitle2" fontWeight="bold" color="primary.main">
                {project.progressPercentage ?? 0}%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={project.progressPercentage ?? 0}
              sx={{
                height: 8,
                borderRadius: 1,
              }}
            />
          </Box>
        </CardContent>
      </Card>

      {/* Super Admin Progress & Status Configuration Panel */}
      <Card variant="outlined" sx={{ borderRadius: 2, mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}>
            <EmailOutlinedIcon color="primary" />
            <Typography variant="h6" fontWeight="bold">
              Super Admin Progress Control & Automated Client Notification
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Adjust project progress and status. Posting an update will trigger an automated email from <strong>noreply@webliix.com</strong> to the customer and create a live notification in their client portal.
          </Typography>

          {progressSuccess && (
            <Alert severity="success" sx={{ mb: 2.5, fontWeight: "bold" }}>
              Project progress updated successfully! Client has been notified via email and portal.
            </Alert>
          )}

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1.2fr 0.8fr" }, gap: 3, alignItems: "center" }}>
            <Box>
              <Typography variant="caption" fontWeight="bold" color="text.secondary">
                Adjust Progress: {progressVal}%
              </Typography>
              <Slider
                value={progressVal}
                min={0}
                max={100}
                step={5}
                onChange={(_, val) => setProgressVal(val as number)}
                valueLabelDisplay="auto"
                sx={{ my: 1 }}
              />
            </Box>

            <TextField
              select
              size="small"
              label="Project Status"
              value={statusVal}
              onChange={(e) => setStatusVal(e.target.value)}
            >
              <MenuItem value="PLANNING">Planning & Initiation</MenuItem>
              <MenuItem value="IN_PROGRESS">In Progress (Active)</MenuItem>
              <MenuItem value="TESTING">QA & Testing</MenuItem>
              <MenuItem value="COMPLETED">Completed & Deployed</MenuItem>
              <MenuItem value="ON_HOLD">On Hold</MenuItem>
            </TextField>
          </Box>

          <Box sx={{ mt: 2.5, display: "flex", gap: 2, flexWrap: "wrap" }}>
            <TextField
              size="small"
              fullWidth
              placeholder="Add an update note for the client (e.g. Completed Phase 2 UI wireframes and database migrations)..."
              value={updateNote}
              onChange={(e) => setUpdateNote(e.target.value)}
              sx={{ flex: 1 }}
            />
            <Button
              variant="contained"
              disabled={updatingProgress}
              onClick={handleUpdateProgressAndNotify}
              sx={{ fontWeight: "bold", px: 3, whiteSpace: "nowrap" }}
            >
              {updatingProgress ? "Updating..." : "Post Update & Notify Client"}
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Project Invoices, Billing & Financial Health */}
      <Card variant="outlined" sx={{ borderRadius: 2, mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 2, mb: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <AccountBalanceWalletOutlinedIcon color="primary" />
              <Typography variant="h6" fontWeight="bold">
                Project Invoices & Financial Health
              </Typography>
            </Box>
            <Box sx={{ display: "flex", gap: 1.5 }}>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleOpenCreateInvoice}
                sx={{ fontWeight: "bold" }}
              >
                Create Project Invoice
              </Button>
            </Box>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Manage client billing, issue milestone invoices, and track payments recorded against this project.
          </Typography>

          {/* Financial KPI Summary Cards */}
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(5, 1fr)" }, gap: 2, mb: 3 }}>
            <Box sx={{ p: 2, borderRadius: 2, bgcolor: "action.hover", border: 1, borderColor: "divider" }}>
              <Typography variant="caption" fontWeight="bold" color="text.secondary" textTransform="uppercase">
                Contract Budget
              </Typography>
              <Typography variant="h6" fontWeight="bold" sx={{ mt: 0.5 }}>
                {projectBilling?.budget
                  ? formatCurrency(projectBilling.budget, projectBilling?.currency || project.currency || "INR")
                  : project.budget
                  ? formatCurrency(project.budget, project.currency || "INR")
                  : "Custom Scope"}
              </Typography>
            </Box>

            <Box sx={{ p: 2, borderRadius: 2, bgcolor: "action.hover", border: 1, borderColor: "divider" }}>
              <Typography variant="caption" fontWeight="bold" color="primary.main" textTransform="uppercase">
                Total Invoiced
              </Typography>
              <Typography variant="h6" fontWeight="bold" color="primary.main" sx={{ mt: 0.5 }}>
                {formatCurrency(projectBilling?.totalBilled || 0, projectBilling?.currency || project.currency || "INR")}
              </Typography>
            </Box>

            <Box sx={{ p: 2, borderRadius: 2, bgcolor: "action.hover", border: 1, borderColor: "divider" }}>
              <Typography variant="caption" fontWeight="bold" color="success.main" textTransform="uppercase">
                Total Paid
              </Typography>
              <Typography variant="h6" fontWeight="bold" sx={{ color: "success.main", mt: 0.5 }}>
                {formatCurrency(projectBilling?.totalPaid || 0, projectBilling?.currency || project.currency || "INR")}
              </Typography>
            </Box>

            <Box sx={{ p: 2, borderRadius: 2, bgcolor: "action.hover", border: 1, borderColor: "divider" }}>
              <Typography variant="caption" fontWeight="bold" color="warning.main" textTransform="uppercase">
                Pending Due
              </Typography>
              <Typography variant="h6" fontWeight="bold" sx={{ color: "warning.main", mt: 0.5 }}>
                {formatCurrency(projectBilling?.pendingDueOnInvoices || 0, projectBilling?.currency || project.currency || "INR")}
              </Typography>
            </Box>

            <Box sx={{ p: 2, borderRadius: 2, bgcolor: "action.hover", border: 1, borderColor: "divider" }}>
              <Typography variant="caption" fontWeight="bold" color="text.secondary" textTransform="uppercase">
                Remaining Balance
              </Typography>
              <Typography variant="h6" fontWeight="bold" sx={{ mt: 0.5 }}>
                {formatCurrency(projectBilling?.remainingProjectBalance || 0, projectBilling?.currency || project.currency || "INR")}
              </Typography>
            </Box>
          </Box>

          {/* Project Invoices Table */}
          {projectBilling?.invoices && projectBilling.invoices.length > 0 ? (
            <TableContainer sx={{ border: 1, borderColor: "divider", borderRadius: 2 }}>
              <Table size="small">
                <TableHead sx={{ bgcolor: "action.hover" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: "bold" }}>Invoice #</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>Issue Date</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>Due Date</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>Total Amount</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>Paid</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>Pending Due</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: "bold", textAlign: "right" }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {projectBilling.invoices.map((inv) => (
                    <TableRow key={inv.id} hover>
                      <TableCell sx={{ fontWeight: "bold", color: "primary.main" }}>
                        {inv.invoiceNumber}
                      </TableCell>
                      <TableCell>{inv.issueDate ? new Date(inv.issueDate).toLocaleDateString() : "—"}</TableCell>
                      <TableCell>{inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : "—"}</TableCell>
                      <TableCell sx={{ fontWeight: "bold" }}>{formatCurrency(inv.totalAmount || 0, inv.currency || project.currency || "INR")}</TableCell>
                      <TableCell sx={{ color: "success.main", fontWeight: "bold" }}>{formatCurrency(inv.paidAmount || 0, inv.currency || project.currency || "INR")}</TableCell>
                      <TableCell sx={{ color: inv.pendingAmount > 0 ? "warning.main" : "text.secondary", fontWeight: "bold" }}>
                        {formatCurrency(inv.pendingAmount || 0, inv.currency || project.currency || "INR")}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={inv.status}
                          size="small"
                          color={inv.status === "PAID" ? "success" : inv.status === "PARTIALLY_PAID" ? "info" : "warning"}
                          sx={{ fontWeight: "bold" }}
                        />
                      </TableCell>
                      <TableCell sx={{ textAlign: "right" }}>
                        <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end", alignItems: "center" }}>
                          {inv.status !== "PAID" && (
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<PaymentOutlinedIcon />}
                              onClick={() => handleOpenRecordPayment(inv)}
                              sx={{ fontWeight: "bold" }}
                            >
                              Record Payment
                            </Button>
                          )}
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<EditNoteOutlinedIcon />}
                            onClick={() => handleOpenEditInvoice(inv)}
                            sx={{ fontWeight: "bold" }}
                          >
                            Edit
                          </Button>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleOpenDeleteInvoice(inv)}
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
          ) : (
            <Box sx={{ p: 3, textAlign: "center", bgcolor: "action.hover", borderRadius: 2, border: "1px dashed", borderColor: "divider" }}>
              <Typography variant="body2" color="text.secondary">
                No invoices have been issued for this project yet. Click &quot;Create Project Invoice&quot; to bill the customer.
              </Typography>
            </Box>
          )}

          {/* Employee Billing & Payment Submissions */}
          <Divider sx={{ my: 3 }} />
          <Box sx={{ mb: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
              <Box>
                <Typography variant="subtitle1" fontWeight="bold">
                  Employee Billing & Payment Submissions ({projectBilling?.paymentSubmissions?.length || 0})
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Bills submitted by assigned employees. Approving will automatically generate an official PAID invoice and update project financial totals.
                </Typography>
              </Box>
              {reviewSuccessMsg && (
                <Alert severity="success" sx={{ py: 0, px: 2, fontSize: "0.8125rem", fontWeight: "bold" }}>
                  {reviewSuccessMsg}
                </Alert>
              )}
            </Box>
          </Box>

          {projectBilling?.paymentSubmissions && projectBilling.paymentSubmissions.length > 0 ? (
            <TableContainer sx={{ border: 1, borderColor: "divider", borderRadius: 2 }}>
              <Table size="small">
                <TableHead sx={{ bgcolor: "action.hover" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: "bold" }}>Date</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>Employee</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>Amount</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>Payment Method & Ref</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>Notes / Summary</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: "bold", textAlign: "right" }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {projectBilling.paymentSubmissions.map((sub: any) => (
                    <TableRow key={sub.id} hover>
                      <TableCell sx={{ whiteSpace: "nowrap" }}>
                        {sub.paymentDate ? new Date(sub.paymentDate).toLocaleDateString() : "—"}
                      </TableCell>
                      <TableCell sx={{ fontWeight: "bold" }}>
                        {sub.employeeName || "Employee"}
                      </TableCell>
                      <TableCell sx={{ fontWeight: "bold", color: "primary.main" }}>
                        {formatCurrency(sub.amount || 0, projectBilling?.currency || project.currency || "INR")}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {sub.paymentMethod || "—"}
                        </Typography>
                        {sub.referenceNumber && (
                          <Typography variant="caption" color="text.secondary" display="block">
                            Ref: {sub.referenceNumber}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell sx={{ maxWidth: 240 }}>
                        <Typography variant="body2" color="text.secondary">
                          {sub.notes || "—"}
                        </Typography>
                        {sub.reviewNotes && (
                          <Typography variant="caption" color="text.secondary" sx={{ fontStyle: "italic", display: "block" }}>
                            Admin note: {sub.reviewNotes}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={sub.status}
                          size="small"
                          color={sub.status === "APPROVED" ? "success" : sub.status === "REJECTED" ? "error" : "warning"}
                          sx={{ fontWeight: "bold" }}
                        />
                      </TableCell>
                      <TableCell sx={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        {sub.status === "PENDING_REVIEW" ? (
                          <Box sx={{ display: "inline-flex", gap: 1 }}>
                            <Button
                              size="small"
                              variant="contained"
                              color="success"
                              onClick={() => handleOpenReviewSubmission(sub, "APPROVED")}
                              sx={{ fontWeight: "bold", textTransform: "none" }}
                            >
                              Accept (Approve & Invoice)
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              color="error"
                              onClick={() => handleOpenReviewSubmission(sub, "REJECTED")}
                              sx={{ fontWeight: "bold", textTransform: "none" }}
                            >
                              Reject
                            </Button>
                          </Box>
                        ) : sub.status === "APPROVED" ? (
                          <Typography variant="caption" color="success.main" fontWeight="bold">
                            ✓ Invoiced {sub.linkedInvoiceId ? `(#${sub.linkedInvoiceId})` : ""}
                          </Typography>
                        ) : (
                          <Typography variant="caption" color="text.secondary">
                            Reviewed
                          </Typography>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Box sx={{ p: 2, textAlign: "center", bgcolor: "action.hover", borderRadius: 2, border: "1px dashed", borderColor: "divider" }}>
              <Typography variant="body2" color="text.secondary">
                No billing submissions submitted by employees for this project yet.
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Project Team & Assigned Staff */}
      <Card variant="outlined" sx={{ borderRadius: 2, mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 2, mb: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <PeopleOutlineIcon color="primary" />
              <Box>
                <Typography variant="h6" fontWeight="bold">
                  Project Team & Assigned Staff ({members.length})
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Employees assigned to this project can view deliverables, submit daily work logs, and bill client invoices.
                </Typography>
              </Box>
            </Box>
            <Button
              variant="contained"
              startIcon={<PersonAddAlt1OutlinedIcon />}
              onClick={handleOpenAssignMember}
              sx={{ fontWeight: "bold" }}
            >
              Assign Employee to Project
            </Button>
          </Box>

          {members.length > 0 ? (
            <TableContainer sx={{ border: 1, borderColor: "divider", borderRadius: 2 }}>
              <Table size="small">
                <TableHead sx={{ bgcolor: "action.hover" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: "bold" }}>Employee</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>Code</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>Department / Designation</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>Project Role</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>Assigned Date</TableCell>
                    <TableCell sx={{ fontWeight: "bold", textAlign: "right" }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {members.map((m) => (
                    <TableRow key={m.id} hover>
                      <TableCell>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                          <Avatar sx={{ width: 32, height: 32, bgcolor: "primary.main", fontSize: "0.875rem", fontWeight: "bold" }}>
                            {(m.employeeName || "E").charAt(0).toUpperCase()}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight="bold">
                              {m.employeeName || `Staff Member #${m.userId}`}
                            </Typography>
                            {m.employeeEmail && (
                              <Typography variant="caption" color="text.secondary">
                                {m.employeeEmail}
                              </Typography>
                            )}
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={m.employeeCode || `ID #${m.employeeId || m.userId}`}
                          size="small"
                          variant="outlined"
                          sx={{ fontSize: "0.75rem", fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {m.designationName || "Staff"}
                        </Typography>
                        {m.departmentName && (
                          <Typography variant="caption" color="text.secondary">
                            {m.departmentName}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={m.roleInProject || "Member"}
                          size="small"
                          color="primary"
                          sx={{ fontWeight: "bold" }}
                        />
                      </TableCell>
                      <TableCell>
                        {m.assignedDate ? new Date(m.assignedDate).toLocaleDateString() : "—"}
                      </TableCell>
                      <TableCell sx={{ textAlign: "right" }}>
                        <IconButton
                          size="small"
                          color="error"
                          title="Remove from project"
                          onClick={() => handleRemoveMember(m.id)}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Box sx={{ p: 3, textAlign: "center", bgcolor: "action.hover", borderRadius: 2, border: "1px dashed", borderColor: "divider" }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                No employees are currently assigned to this project.
              </Typography>
              <Button
                size="small"
                variant="outlined"
                startIcon={<PersonAddAlt1OutlinedIcon />}
                onClick={handleOpenAssignMember}
              >
                Assign First Team Member
              </Button>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Employee Daily Tasks & Work Submissions */}
      <Card variant="outlined" sx={{ borderRadius: 2, mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 2, mb: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <AssignmentTurnedInOutlinedIcon color="primary" />
              <Box>
                <Typography variant="h6" fontWeight="bold">
                  Employee Daily Tasks & Work Submissions ({projectWorkLogs.length})
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Daily logs, sprint tasks, work units, and incremental costs submitted by employees on this project.
                </Typography>
              </Box>
            </Box>
            <Chip
              label={`Accumulated Day Cost: ${formatCurrency(
                projectWorkLogs.reduce((acc: number, item: any) => acc + (Number(item.workCost) || 0), 0),
                project.currency || "INR"
              )}`}
              color="primary"
              variant="outlined"
              sx={{ fontWeight: "bold" }}
            />
          </Box>

          {projectWorkLogs.length > 0 ? (
            <TableContainer sx={{ border: 1, borderColor: "divider", borderRadius: 2 }}>
              <Table size="small">
                <TableHead sx={{ bgcolor: "action.hover" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: "bold" }}>Date</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>Employee</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>Work Summary</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>Tasks Completed</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>Hours / Units</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>Day Cost Added</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {projectWorkLogs.map((log: any) => (
                    <TableRow key={log.id} hover>
                      <TableCell sx={{ whiteSpace: "nowrap", fontWeight: 600 }}>
                        {log.logDate ? new Date(log.logDate).toLocaleDateString() : "—"}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          {log.employeeName || "Employee"}
                        </Typography>
                        {log.employeeCode && (
                          <Typography variant="caption" color="text.secondary">
                            {log.employeeCode}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell sx={{ maxWidth: 300 }}>
                        <Typography variant="body2" fontWeight={600}>
                          {log.workSummary}
                        </Typography>
                        {log.taskTitle && (
                          <Typography variant="caption" color="primary.main" display="block">
                            Task: {log.taskTitle}
                          </Typography>
                        )}
                        {log.blockers && (
                          <Typography variant="caption" color="error.main" display="block">
                            Blockers: {log.blockers}
                          </Typography>
                        )}
                        {log.reviewNotes && (
                          <Typography variant="caption" color="text.secondary" sx={{ fontStyle: "italic", display: "block" }}>
                            Review Note: {log.reviewNotes}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell sx={{ maxWidth: 220 }}>
                        <Typography variant="body2" color="text.secondary">
                          {log.tasksCompleted || "—"}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ whiteSpace: "nowrap" }}>
                        {log.workUnits || log.hoursWorked ? `${log.workUnits || log.hoursWorked} hrs/units` : "—"}
                      </TableCell>
                      <TableCell sx={{ whiteSpace: "nowrap" }}>
                        {log.workCost && Number(log.workCost) > 0 ? (
                          <Typography variant="body2" fontWeight="bold" sx={{ color: "success.main" }}>
                            +{formatCurrency(Number(log.workCost), project.currency || "INR")}
                          </Typography>
                        ) : (
                          <Typography variant="body2" color="text.secondary">—</Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={log.status}
                          size="small"
                          color={log.status === "APPROVED" ? "success" : log.status === "REJECTED" ? "error" : "warning"}
                          sx={{ fontWeight: "bold" }}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Box sx={{ p: 3, textAlign: "center", bgcolor: "action.hover", borderRadius: 2, border: "1px dashed", borderColor: "divider" }}>
              <Typography variant="body2" color="text.secondary">
                No daily tasks or work logs submitted for this project yet.
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "1.1fr 0.9fr" }, gap: 3 }}>
        {/* Left Column: Milestones, Tasks & Documentation */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {/* Milestones / Phases */}
          <Card variant="outlined" sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <FlagOutlinedIcon color="primary" />
                  <Typography variant="h6" fontWeight="bold">
                    Lifecycle Phases & Milestones
                  </Typography>
                </Box>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={handleOpenAddMilestone}
                  sx={{ fontWeight: "bold" }}
                >
                  Add Milestone
                </Button>
              </Box>
              <Divider sx={{ mb: 2 }} />

              {milestones.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: "center" }}>
                  No milestones configured yet for this project.
                </Typography>
              ) : (
                <Box sx={{ display: "grid", gap: 1.5 }}>
                  {milestones.map((m) => (
                    <Box
                      key={m.id}
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        bgcolor: m.completed ? "action.hover" : "background.paper",
                        border: 1,
                        borderColor: m.completed ? "success.light" : "divider",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: 1,
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Checkbox
                          checked={Boolean(m.completed)}
                          onChange={() => handleToggleMilestone(m)}
                          color="success"
                        />
                        <Box>
                          <Typography
                            variant="subtitle2"
                            fontWeight="bold"
                            sx={{ textDecoration: m.completed ? "line-through" : "none" }}
                          >
                            {m.title || m.milestoneName}
                          </Typography>
                          {m.description && (
                            <Typography variant="caption" color="text.secondary">
                              {m.description}
                            </Typography>
                          )}
                        </Box>
                      </Box>

                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        {m.dueDate && (
                          <Chip
                            label={`Target: ${new Date(m.dueDate).toLocaleDateString()}`}
                            size="small"
                            sx={{ fontWeight: "bold", fontSize: "0.75rem" }}
                          />
                        )}
                        <IconButton
                          size="small"
                          color="primary"
                          title="Edit Milestone"
                          onClick={() => handleOpenEditMilestone(m)}
                        >
                          <EditNoteOutlinedIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          title="Delete Milestone"
                          onClick={() => handleDeleteMilestone(m.id)}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </Box>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>

          {/* Tasks */}
          <Card variant="outlined" sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <TaskOutlinedIcon color="primary" />
                  <Typography variant="h6" fontWeight="bold">
                    Task Breakdown
                  </Typography>
                </Box>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={handleOpenAddTask}
                  sx={{ fontWeight: "bold" }}
                >
                  Add Task
                </Button>
              </Box>
              <Divider sx={{ mb: 2 }} />

              {tasks.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: "center" }}>
                  No individual tasks logged yet for this project.
                </Typography>
              ) : (
                <Box sx={{ display: "grid", gap: 1.5 }}>
                  {tasks.map((t) => (
                    <Box
                      key={t.id}
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        bgcolor: "background.paper",
                        border: 1,
                        borderColor: "divider",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: 1,
                      }}
                    >
                      <Box>
                        <Typography variant="body2" fontWeight="bold">
                          {t.title || t.taskName}
                        </Typography>
                        {t.description && (
                          <Typography variant="caption" color="text.secondary" display="block">
                            {t.description}
                          </Typography>
                        )}
                        {t.assignedTo && (
                          <Typography variant="caption" color="primary.main" fontWeight={600} display="block">
                            Assigned to: {t.assignedTo}
                          </Typography>
                        )}
                      </Box>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Chip
                          label={t.status || "TODO"}
                          size="small"
                          color={t.status === "DONE" ? "success" : "default"}
                          sx={{ fontSize: "0.725rem", fontWeight: "bold" }}
                        />
                        <IconButton
                          size="small"
                          color="primary"
                          title="Edit Task"
                          onClick={() => handleOpenEditTask(t)}
                        >
                          <EditNoteOutlinedIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          title="Delete Task"
                          onClick={() => handleDeleteTask(t.id)}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </Box>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>

          {/* Documentation & Architecture Blueprint */}
          <Card variant="outlined" sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1.5, mb: 2 }}>
                <Box>
                  <Typography variant="h6" fontWeight="bold">
                    Project Documentation & Technical Blueprint
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Technical specifications, schema diagrams, and architecture blueprints.
                  </Typography>
                </Box>
                {project.documentationUrl && (
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<OpenInNewIcon />}
                    href={project.documentationUrl}
                    target="_blank"
                    sx={{ fontWeight: "bold" }}
                  >
                    Open Cloud Link
                  </Button>
                )}
              </Box>
              <Divider sx={{ mb: 2 }} />

              <Box sx={{ p: 2, borderRadius: 2, bgcolor: "action.hover", border: 1, borderColor: "divider", mb: 2.5 }}>
                <Typography variant="caption" fontWeight="bold" color="text.secondary" textTransform="uppercase">
                  Architecture Specifications
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.5, whiteSpace: "pre-wrap" }}>
                  {project.architectureNotes || "Standard Webliix Enterprise Microservices Architecture with Spring Boot and React."}
                </Typography>
              </Box>

              <Divider sx={{ my: 2.5 }} />

              <Box sx={{ mb: 1.5 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
                  <FolderSharedOutlinedIcon color="primary" />
                  <Typography variant="subtitle1" fontWeight="bold">
                    Project Deliverables & Shared Documents ({projectDocuments.length})
                  </Typography>
                </Box>
                <Typography variant="caption" color="text.secondary">
                  Contracts, briefs, UI assets, production builds, and reports linked to this project.
                </Typography>
              </Box>

              <DocumentExplorer
                documents={projectDocuments}
                onRefresh={loadData}
                allowUpload={true}
                module="PROJECT"
                referenceId={Number(project.id)}
                productName={project.projectName}
                customerName={project.customerName || project.customerCompanyName}
              />
            </CardContent>
          </Card>

          {/* Project Support Tickets & Live Chat Helpdesk */}
          <Card variant="outlined" sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <SupportAgentIcon color="primary" />
                  <Box>
                    <Typography variant="h6" fontWeight="bold">
                      Project Support & Live Tickets ({projectTickets.length})
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Client-generated tickets and live chat communications with support team.
                    </Typography>
                  </Box>
                </Box>
                <Button
                  size="small"
                  variant="contained"
                  startIcon={<ConfirmationNumberOutlinedIcon />}
                  onClick={() => setTicketCreateOpen(true)}
                  sx={{ fontWeight: "bold" }}
                >
                  Raise Support Ticket
                </Button>
              </Box>
              <Divider sx={{ mb: 2 }} />

              {projectTickets.length === 0 ? (
                <Box sx={{ textAlign: "center", py: 3, px: 2 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                    No support tickets currently raised for this project.
                  </Typography>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={() => setTicketCreateOpen(true)}
                  >
                    Raise First Ticket
                  </Button>
                </Box>
              ) : (
                <Box sx={{ display: "grid", gap: 1.5 }}>
                  {projectTickets.map((t) => (
                    <Box
                      key={t.id}
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        bgcolor: "background.paper",
                        border: 1,
                        borderColor: "divider",
                        display: "flex",
                        flexDirection: { xs: "column", sm: "row" },
                        alignItems: { xs: "flex-start", sm: "center" },
                        justifyContent: "space-between",
                        gap: 1.5,
                      }}
                    >
                      <Box>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
                          <Typography
                            variant="subtitle2"
                            fontWeight="bold"
                            color="primary.main"
                            sx={{ cursor: "pointer", "&:hover": { textDecoration: "underline" } }}
                            onClick={() => {
                              setSelectedTicketId(t.id);
                              setTicketDetailsOpen(true);
                            }}
                          >
                            {t.ticketNumber}
                          </Typography>
                          <Chip
                            label={t.status}
                            size="small"
                            color={t.status === "RESOLVED" || t.status === "CLOSED" ? "success" : t.status === "IN_PROGRESS" ? "warning" : "primary"}
                            sx={{ fontSize: "0.6875rem", fontWeight: "bold", height: 20 }}
                          />
                          <Chip
                            label={t.priority}
                            size="small"
                            variant="outlined"
                            color={t.priority === "CRITICAL" || t.priority === "HIGH" ? "error" : "default"}
                            sx={{ fontSize: "0.6875rem", fontWeight: "bold", height: 20 }}
                          />
                        </Box>
                        <Typography variant="body2" fontWeight="bold">
                          {t.title}
                        </Typography>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 0.5 }}>
                          <Typography variant="caption" color="text.secondary">
                            Category: {t.category}
                          </Typography>
                          {t.assignedToName && (
                            <Typography variant="caption" color="primary.main" fontWeight={600}>
                              • Agent: {t.assignedToName}
                            </Typography>
                          )}
                        </Box>
                      </Box>

                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<ChatOutlinedIcon />}
                        onClick={() => {
                          setSelectedTicketId(t.id);
                          setTicketDetailsOpen(true);
                        }}
                        sx={{ fontWeight: "bold", whiteSpace: "nowrap" }}
                      >
                        Live Chat
                      </Button>
                    </Box>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Box>

        {/* Right Column: Project Instructions & Client Updates */}
        <Box>
          <Card variant="outlined" sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2 }}>
                <ForumOutlinedIcon color="primary" />
                <Box>
                  <Typography variant="h6" fontWeight="bold">
                    Client Instructions & Updates Stream
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Real-time instructions and feedback between client and Webliix team.
                  </Typography>
                </Box>
              </Box>
              <Divider sx={{ mb: 2 }} />

              {/* Input Box */}
              <Box sx={{ mb: 3 }}>
                <TextField
                  multiline
                  rows={3}
                  fullWidth
                  placeholder="Post an update or reply to client instructions..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  sx={{ mb: 1.5 }}
                />
                <Button
                  variant="contained"
                  endIcon={<SendIcon />}
                  disabled={!newComment.trim() || submittingComment}
                  onClick={handlePostComment}
                  sx={{ fontWeight: "bold" }}
                >
                  Send Team Update
                </Button>
              </Box>

              {/* Message List */}
              <Box sx={{ display: "grid", gap: 2, maxHeight: 480, overflowY: "auto" }}>
                {comments.length === 0 ? (
                  <Typography variant="caption" color="text.secondary" sx={{ py: 3, textAlign: "center" }}>
                    No instructions or updates recorded yet.
                  </Typography>
                ) : (
                  comments.map((c) => (
                    <Box
                      key={c.id}
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        bgcolor: c.authorRole === "CLIENT" ? "action.hover" : "background.paper",
                        border: 1,
                        borderColor: "divider",
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <Avatar sx={{ width: 28, height: 28, fontSize: "0.75rem", bgcolor: c.authorRole === "CLIENT" ? "primary.main" : "secondary.main" }}>
                            {(c.authorName || (c.authorRole === "CLIENT" ? "C" : "A")).charAt(0)}
                          </Avatar>
                          <Typography variant="subtitle2" fontWeight="bold">
                            {c.authorName || (c.authorRole === "CLIENT" ? "Client Instruction" : "Webliix Lead")}
                          </Typography>
                        </Box>
                        <Chip
                          label={c.authorRole === "CLIENT" ? "Client" : "Team"}
                          size="small"
                          color={c.authorRole === "CLIENT" ? "primary" : "default"}
                          sx={{ fontSize: "0.6875rem", fontWeight: "bold" }}
                        />
                      </Box>
                      <Typography variant="body2" color="text.primary" sx={{ fontSize: "0.875rem", lineHeight: 1.5 }}>
                        {c.message || c.comment}
                      </Typography>
                      {c.createdAt && (
                        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: "block" }}>
                          {new Date(c.createdAt).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}
                        </Typography>
                      )}
                    </Box>
                  ))
                )}
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>

      {/* Add / Edit Milestone Dialog */}
      <Dialog open={milestoneDialogOpen} onClose={() => setMilestoneDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: "bold" }}>
          {editingMilestoneId ? "Edit Project Lifecycle Milestone" : "Add Project Lifecycle Milestone"}
        </DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 2 }}>
          <TextField
            required
            fullWidth
            label="Milestone / Phase Title"
            placeholder="e.g. Phase 6: Mobile App Integration"
            value={newMilestoneTitle}
            onChange={(e) => setNewMilestoneTitle(e.target.value)}
          />
          <TextField
            multiline
            rows={2}
            fullWidth
            label="Phase Description"
            value={newMilestoneDesc}
            onChange={(e) => setNewMilestoneDesc(e.target.value)}
          />
          <TextField
            fullWidth
            type="date"
            label="Target Due Date"
            value={newMilestoneDate}
            onChange={(e) => setNewMilestoneDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setMilestoneDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveMilestone} sx={{ fontWeight: "bold" }}>
            {editingMilestoneId ? "Update Milestone" : "Save Milestone"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add / Edit Task Dialog */}
      <Dialog open={taskDialogOpen} onClose={() => setTaskDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: "bold" }}>
          {editingTaskId ? "Edit Project Task" : "Add Project Task"}
        </DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 2 }}>
          <TextField
            required
            fullWidth
            label="Task Name"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
          />
          <TextField
            multiline
            rows={2}
            fullWidth
            label="Task Description"
            value={newTaskDesc}
            onChange={(e) => setNewTaskDesc(e.target.value)}
          />
          <TextField
            fullWidth
            label="Assignee"
            placeholder="e.g. Lead Engineer"
            value={newTaskAssignee}
            onChange={(e) => setNewTaskAssignee(e.target.value)}
          />
          {editingTaskId && (
            <TextField
              select
              fullWidth
              label="Task Status"
              value={newTaskStatus}
              onChange={(e) => setNewTaskStatus(e.target.value)}
            >
              <MenuItem value="TODO">To Do</MenuItem>
              <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
              <MenuItem value="REVIEW">In Review</MenuItem>
              <MenuItem value="DONE">Completed (Done)</MenuItem>
            </TextField>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setTaskDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveTask} sx={{ fontWeight: "bold" }}>
            {editingTaskId ? "Update Task" : "Save Task"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Documentation Dialog */}
      <Dialog open={docDialogOpen} onClose={() => setDocDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: "bold" }}>Edit Project Documentation & Specs</DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 2 }}>
          <TextField
            fullWidth
            label="Cloud Documentation Link"
            value={docUrl}
            onChange={(e) => setDocUrl(e.target.value)}
          />
          <TextField
            multiline
            rows={4}
            fullWidth
            label="Architecture Notes & Technical Specs"
            value={archNotes}
            onChange={(e) => setArchNotes(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDocDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveDocumentation} sx={{ fontWeight: "bold" }}>
            Save Documentation
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create Project Invoice Dialog */}
      <Dialog
        open={invoiceDialogOpen}
        onClose={() => !submittingInvoice && setInvoiceDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: "bold" }}>
          Generate & Issue Project Invoice
        </DialogTitle>
        <DialogContent dividers sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
          {invoiceSuccessMsg && <Alert severity="success">{invoiceSuccessMsg}</Alert>}

          <Box sx={{ p: 2, bgcolor: "action.hover", borderRadius: 2, display: "flex", gap: 3, flexWrap: "wrap" }}>
            <Typography variant="body2">
              Project: <strong>{project?.projectName} ({project?.projectCode})</strong>
            </Typography>
            <Typography variant="body2">
              Customer: <strong>{project?.customerCompanyName || project?.customerName || "Enterprise Client"}</strong>
            </Typography>
          </Box>

          <Typography variant="subtitle2" fontWeight="bold">
            Invoice Line Items
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
            {newInvoiceItems.map((item, idx) => (
              <Box key={idx} sx={{ display: "flex", gap: 1, alignItems: "center", p: 1.5, border: 1, borderColor: "divider", borderRadius: 2 }}>
                <TextField
                  label="Item Name / Phase"
                  size="small"
                  value={item.itemName}
                  onChange={(e) => handleInvoiceItemChange(idx, "itemName", e.target.value)}
                  sx={{ flex: 2 }}
                />
                <TextField
                  label="Description"
                  size="small"
                  value={item.description}
                  onChange={(e) => handleInvoiceItemChange(idx, "description", e.target.value)}
                  sx={{ flex: 2 }}
                />
                <TextField
                  label="Qty"
                  type="number"
                  size="small"
                  value={item.quantity}
                  onChange={(e) => handleInvoiceItemChange(idx, "quantity", Number(e.target.value))}
                  sx={{ width: 90 }}
                />
                <TextField
                  label={`Unit Price (${getCurrencySymbol(project.currency || "INR").trim()})`}
                  type="number"
                  size="small"
                  value={item.unitPrice}
                  onChange={(e) => handleInvoiceItemChange(idx, "unitPrice", Number(e.target.value))}
                  sx={{ width: 120 }}
                />
                <Typography variant="body2" fontWeight="bold" sx={{ width: 100, textAlign: "right" }}>
                  {formatCurrency((Number(item.quantity) || 0) * (Number(item.unitPrice) || 0), project.currency || "INR")}
                </Typography>
                <IconButton size="small" color="error" onClick={() => handleRemoveInvoiceItem(idx)} disabled={newInvoiceItems.length === 1}>
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              </Box>
            ))}
            <Button startIcon={<AddIcon />} onClick={handleAddInvoiceItem} sx={{ alignSelf: "flex-start", fontWeight: "bold" }}>
              Add Line Item
            </Button>
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
            <TextField
              label={`Tax Amount (${getCurrencySymbol(project.currency || "INR").trim()})`}
              type="number"
              size="small"
              value={newInvoiceTax}
              onChange={(e) => setNewInvoiceTax(Number(e.target.value))}
            />
            <TextField
              label={`Discount Amount (${getCurrencySymbol(project.currency || "INR").trim()})`}
              type="number"
              size="small"
              value={newInvoiceDiscount}
              onChange={(e) => setNewInvoiceDiscount(Number(e.target.value))}
            />
          </Box>

          <TextField
            label="Invoice Notes & Payment Instructions"
            multiline
            rows={2}
            fullWidth
            size="small"
            value={newInvoiceNotes}
            onChange={(e) => setNewInvoiceNotes(e.target.value)}
          />

          <Box sx={{ p: 2, bgcolor: "primary.50", borderRadius: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Typography variant="subtitle1" fontWeight="bold" color="primary.main">
              Total Invoice Amount ({project.currency || "INR"})
            </Typography>
            <Typography variant="h5" fontWeight="bold" color="primary.main">
              {formatCurrency(invoiceTotal, project.currency || "INR")}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setInvoiceDialogOpen(false)} disabled={submittingInvoice}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleCreateInvoiceSubmit}
            disabled={submittingInvoice || invoiceTotal <= 0}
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
              Total Invoice: <strong>{formatCurrency(paymentInvoice?.totalAmount || 0, paymentInvoice?.currency || project.currency || "INR")}</strong>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Already Paid: <strong>{formatCurrency(paymentInvoice?.paidAmount || 0, paymentInvoice?.currency || project.currency || "INR")}</strong>
            </Typography>
            <Typography variant="body2" fontWeight="bold" color="warning.main">
              Pending Balance: {formatCurrency(paymentInvoice?.pendingAmount || 0, paymentInvoice?.currency || project.currency || "INR")}
            </Typography>
          </Box>

          <TextField
            label={`Payment Amount (${getCurrencySymbol(paymentInvoice?.currency || project.currency || "INR").trim()})`}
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
            placeholder="e.g. UTR / Transaction ID"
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

      {/* Ticket Create Drawer */}
      <TicketCreateDrawer
        open={ticketCreateOpen}
        onClose={() => {
          setTicketCreateOpen(false);
          loadData();
        }}
        defaultProjectId={project ? Number(project.id) : undefined}
        defaultProjectName={project ? project.projectName : undefined}
      />

      {/* Assign Employee Modal */}
      <Dialog
        open={memberDialogOpen}
        onClose={() => !submittingMember && setMemberDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: "bold" }}>
          Assign Employee to Project
        </DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2.5, pt: "16px !important" }}>
          {memberError && (
            <Alert severity="error">{memberError}</Alert>
          )}
          <TextField
            select
            fullWidth
            size="small"
            label="Select Employee"
            value={selectedEmployeeId}
            onChange={(e) => setSelectedEmployeeId(e.target.value as any)}
            helperText="Select an employee from the HR roster to assign to this project"
          >
            {allEmployees.map((emp) => (
              <MenuItem key={emp.id} value={emp.id}>
                {emp.firstName} {emp.lastName} ({emp.employeeCode || emp.email})
                {emp.designationName ? ` — ${emp.designationName}` : ""}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            fullWidth
            size="small"
            label="Project Role"
            value={memberRole}
            onChange={(e) => setMemberRole(e.target.value)}
          >
            <MenuItem value="Project Lead">Project Lead / Manager</MenuItem>
            <MenuItem value="Full Stack Developer">Full Stack Developer</MenuItem>
            <MenuItem value="Backend Engineer">Backend Engineer</MenuItem>
            <MenuItem value="Frontend Engineer">Frontend Engineer</MenuItem>
            <MenuItem value="UI/UX Designer">UI/UX Designer</MenuItem>
            <MenuItem value="QA Engineer">QA Engineer / Tester</MenuItem>
            <MenuItem value="DevOps Specialist">DevOps Specialist</MenuItem>
            <MenuItem value="Technical Consultant">Technical Consultant</MenuItem>
            <MenuItem value="Billing Representative">Billing Representative</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button
            onClick={() => setMemberDialogOpen(false)}
            disabled={submittingMember}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleAssignMember}
            disabled={submittingMember || !selectedEmployeeId}
            startIcon={submittingMember ? <CircularProgress size={16} color="inherit" /> : <PersonAddAlt1OutlinedIcon />}
          >
            {submittingMember ? "Assigning..." : "Assign to Project"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Ticket Details & Live Chat Drawer */}
      <TicketDetailsDrawer
        ticketId={selectedTicketId}
        open={ticketDetailsOpen}
        onClose={() => {
          setTicketDetailsOpen(false);
          setSelectedTicketId(null);
          loadData();
        }}
      />

      {/* Review Payment Submission Dialog */}
      <Dialog
        open={reviewSubmissionOpen}
        onClose={() => !submittingReview && setReviewSubmissionOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: "bold" }}>
          {reviewStatus === "APPROVED" ? "Accept & Approve Employee Billing" : "Reject Employee Billing"}
        </DialogTitle>
        <DialogContent dividers>
          {selectedSubmissionForReview && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <Alert severity={reviewStatus === "APPROVED" ? "info" : "warning"}>
                {reviewStatus === "APPROVED"
                  ? `Approving this submission of ${formatCurrency(selectedSubmissionForReview.amount || 0, projectBilling?.currency || project.currency || "INR")} will automatically generate an official PAID invoice for the client, credit the project payments, and update remaining balances.`
                  : `Rejecting this submission of ${formatCurrency(selectedSubmissionForReview.amount || 0, projectBilling?.currency || project.currency || "INR")} will mark it as rejected and notify the employee.`}
              </Alert>

              <Box sx={{ p: 2, bgcolor: "action.hover", borderRadius: 2 }}>
                <Typography variant="subtitle2" fontWeight="bold">
                  Submitted By: {selectedSubmissionForReview.employeeName || "Employee"}
                </Typography>
                <Typography variant="body2">
                  Amount: {formatCurrency(selectedSubmissionForReview.amount || 0, projectBilling?.currency || project.currency || "INR")} • Date: {selectedSubmissionForReview.paymentDate}
                </Typography>
                {selectedSubmissionForReview.notes && (
                  <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                    Note: {selectedSubmissionForReview.notes}
                  </Typography>
                )}
              </Box>

              <TextField
                label="Admin Review Note (Optional)"
                fullWidth
                multiline
                rows={2}
                placeholder={reviewStatus === "APPROVED" ? "e.g. Verified client payment receipt." : "e.g. Please correct the amount or attach proof."}
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setReviewSubmissionOpen(false)} disabled={submittingReview}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color={reviewStatus === "APPROVED" ? "success" : "error"}
            disabled={submittingReview}
            onClick={handleConfirmReviewSubmission}
            sx={{ fontWeight: "bold" }}
          >
            {submittingReview
              ? "Processing..."
              : reviewStatus === "APPROVED"
              ? "Confirm & Issue Paid Invoice"
              : "Confirm Rejection"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Project & Budget Modal */}
      <Dialog
        open={editProjectDialogOpen}
        onClose={() => !submittingProjectEdit && setEditProjectDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: "bold" }}>
          Edit Project & Budget Controls
        </DialogTitle>
        <DialogContent dividers sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
          {projectEditError && <Alert severity="error">{projectEditError}</Alert>}

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "2fr 1fr 1fr" }, gap: 2 }}>
            <TextField
              label="Project Title"
              required
              fullWidth
              size="small"
              value={editProjectName}
              onChange={(e) => setEditProjectName(e.target.value)}
            />
            <TextField
              select
              label="Contract Currency"
              fullWidth
              size="small"
              value={editProjectCurrency}
              onChange={(e) => setEditProjectCurrency(e.target.value)}
            >
              {CURRENCY_OPTIONS.map((c) => (
                <MenuItem key={c.code} value={c.code}>
                  {c.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label={`Total Project Budget (${getCurrencySymbol(editProjectCurrency).trim()})`}
              type="number"
              required
              fullWidth
              size="small"
              helperText="Control overall contract budget"
              value={editProjectBudget}
              onChange={(e) => setEditProjectBudget(Number(e.target.value))}
            />
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr 1fr" }, gap: 2 }}>
            <TextField
              select
              label="Status"
              fullWidth
              size="small"
              value={editProjectStatus}
              onChange={(e) => setEditProjectStatus(e.target.value)}
            >
              <MenuItem value="PLANNING">Planning</MenuItem>
              <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
              <MenuItem value="ON_HOLD">On Hold</MenuItem>
              <MenuItem value="COMPLETED">Completed</MenuItem>
              <MenuItem value="CANCELLED">Cancelled</MenuItem>
            </TextField>

            <TextField
              select
              label="Priority"
              fullWidth
              size="small"
              value={editProjectPriority}
              onChange={(e) => setEditProjectPriority(e.target.value)}
            >
              <MenuItem value="LOW">Low</MenuItem>
              <MenuItem value="MEDIUM">Medium</MenuItem>
              <MenuItem value="HIGH">High</MenuItem>
              <MenuItem value="URGENT">Urgent</MenuItem>
            </TextField>

            <Box sx={{ display: "flex", alignItems: "center" }}>
              <Checkbox
                checked={editProjectBillable}
                onChange={(e) => setEditProjectBillable(e.target.checked)}
              />
              <Typography variant="body2" fontWeight="bold">
                Billable Project
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
            <TextField
              label="Start Date"
              type="date"
              size="small"
              InputLabelProps={{ shrink: true }}
              value={editProjectStartDate}
              onChange={(e) => setEditProjectStartDate(e.target.value)}
            />
            <TextField
              label="Expected End Date"
              type="date"
              size="small"
              InputLabelProps={{ shrink: true }}
              value={editProjectEndDate}
              onChange={(e) => setEditProjectEndDate(e.target.value)}
            />
          </Box>

          <TextField
            label="Project Description & Scope"
            fullWidth
            multiline
            rows={3}
            value={editProjectDesc}
            onChange={(e) => setEditProjectDesc(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setEditProjectDialogOpen(false)} disabled={submittingProjectEdit}>
            Cancel
          </Button>
          <Button
            variant="contained"
            disabled={submittingProjectEdit || !editProjectName.trim()}
            onClick={handleSaveEditProject}
            sx={{ fontWeight: "bold" }}
          >
            {submittingProjectEdit ? "Saving..." : "Save Project & Budget"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Project Confirmation Modal */}
      <Dialog
        open={deleteProjectDialogOpen}
        onClose={() => !deletingProject && setDeleteProjectDialogOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: "bold", color: "error.main" }}>
          Delete Project
        </DialogTitle>
        <DialogContent dividers>
          <Alert severity="warning" sx={{ mb: 2 }}>
            Are you sure you want to permanently delete <strong>{project.projectName}</strong> ({project.projectCode})?
          </Alert>
          <Typography variant="body2" color="text.secondary">
            This action will delete all project milestones, tasks, team allocations, and comments. Existing customer invoices will be kept for accounting records with the project unlinked.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDeleteProjectDialogOpen(false)} disabled={deletingProject}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            disabled={deletingProject}
            onClick={handleConfirmDeleteProject}
            sx={{ fontWeight: "bold" }}
          >
            {deletingProject ? "Deleting..." : "Delete Project Permanently"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Invoice Modal */}
      <Dialog
        open={editInvoiceDialogOpen}
        onClose={() => !submittingInvoiceEdit && setEditInvoiceDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: "bold" }}>
          Edit Invoice {editingInvoiceNumber}
        </DialogTitle>
        <DialogContent dividers sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
          {editInvoiceError && <Alert severity="error">{editInvoiceError}</Alert>}

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr 1fr" }, gap: 2 }}>
            <TextField
              select
              label="Invoice Status"
              fullWidth
              size="small"
              value={editInvoiceStatus}
              onChange={(e) => setEditInvoiceStatus(e.target.value)}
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
              value={editInvoiceCurrency}
              onChange={(e) => setEditInvoiceCurrency(e.target.value)}
            >
              {CURRENCY_OPTIONS.map((c) => (
                <MenuItem key={c.code} value={c.code}>
                  {c.label}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label={`Recorded Paid Amount (${getCurrencySymbol(editInvoiceCurrency).trim()})`}
              type="number"
              fullWidth
              size="small"
              value={editInvoicePaidAmount}
              onChange={(e) => setEditInvoicePaidAmount(Number(e.target.value))}
            />
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
            <TextField
              label="Issue Date"
              type="date"
              size="small"
              InputLabelProps={{ shrink: true }}
              value={editInvoiceIssueDate}
              onChange={(e) => setEditInvoiceIssueDate(e.target.value)}
            />
            <TextField
              label="Due Date"
              type="date"
              size="small"
              InputLabelProps={{ shrink: true }}
              value={editInvoiceDueDate}
              onChange={(e) => setEditInvoiceDueDate(e.target.value)}
            />
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
            <TextField
              label={`Tax Amount (${getCurrencySymbol(project.currency || "INR").trim()})`}
              type="number"
              size="small"
              value={editInvoiceTax}
              onChange={(e) => setEditInvoiceTax(Number(e.target.value))}
            />
            <TextField
              label={`Discount Amount (${getCurrencySymbol(project.currency || "INR").trim()})`}
              type="number"
              size="small"
              value={editInvoiceDiscount}
              onChange={(e) => setEditInvoiceDiscount(Number(e.target.value))}
            />
          </Box>

          <Typography variant="subtitle2" fontWeight="bold">
            Invoice Line Items
          </Typography>

          {editInvoiceItems.map((item, index) => (
            <Box key={index} sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
              <TextField
                placeholder="Item Description / Service"
                size="small"
                sx={{ flex: 3 }}
                value={item.itemName}
                onChange={(e) => handleEditInvoiceItemChange(index, "itemName", e.target.value)}
              />
              <TextField
                placeholder="Qty"
                type="number"
                size="small"
                sx={{ flex: 1 }}
                value={item.quantity}
                onChange={(e) => handleEditInvoiceItemChange(index, "quantity", Number(e.target.value))}
              />
              <TextField
                placeholder="Unit Price"
                type="number"
                size="small"
                sx={{ flex: 1.5 }}
                value={item.unitPrice}
                onChange={(e) => handleEditInvoiceItemChange(index, "unitPrice", Number(e.target.value))}
              />
              <Typography variant="body2" fontWeight="bold" sx={{ minWidth: 70, textAlign: "right" }}>
                {formatCurrency((item.quantity || 0) * (item.unitPrice || 0), project.currency || "INR")}
              </Typography>
              {editInvoiceItems.length > 1 && (
                <IconButton size="small" color="error" onClick={() => handleRemoveEditInvoiceItem(index)}>
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              )}
            </Box>
          ))}

          <Button
            size="small"
            startIcon={<AddIcon />}
            onClick={handleAddEditInvoiceItem}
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
            value={editInvoiceNotes}
            onChange={(e) => setEditInvoiceNotes(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setEditInvoiceDialogOpen(false)} disabled={submittingInvoiceEdit}>
            Cancel
          </Button>
          <Button
            variant="contained"
            disabled={submittingInvoiceEdit}
            onClick={handleSaveEditInvoice}
            sx={{ fontWeight: "bold" }}
          >
            {submittingInvoiceEdit ? "Saving..." : "Save Invoice Changes"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Invoice Confirmation Modal */}
      <Dialog
        open={deleteInvoiceDialogOpen}
        onClose={() => !deletingInvoice && setDeleteInvoiceDialogOpen(false)}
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
            This invoice will be permanently removed. Project billing totals and remaining balances will update automatically.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDeleteInvoiceDialogOpen(false)} disabled={deletingInvoice}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            disabled={deletingInvoice}
            onClick={handleConfirmDeleteInvoice}
            sx={{ fontWeight: "bold" }}
          >
            {deletingInvoice ? "Deleting..." : "Delete Invoice"}
          </Button>
        </DialogActions>
      </Dialog>
    </PageLayout>
  );
}
