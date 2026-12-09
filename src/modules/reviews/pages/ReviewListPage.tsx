import { useState, useEffect, useMemo } from "react";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Card,
  CardContent,
  Tooltip,
  Rating,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Switch,
  FormControlLabel,
  Tabs,
  Tab,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import RefreshIcon from "@mui/icons-material/Refresh";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import GoogleIcon from "@mui/icons-material/Google";
import LanguageIcon from "@mui/icons-material/Language";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import RateReviewIcon from "@mui/icons-material/RateReview";
import VerifiedIcon from "@mui/icons-material/Verified";
import { PageLayout } from "@/shared/components/ui/layout";
import { AppButton } from "@/shared/components/ui/button";
import { LoadingScreen, ErrorState } from "@/shared/components/ui/feedback";
import { reviewApi, type ReviewItem, type ReviewPlatform, type CreateReviewPayload } from "../api/review.api";

type ReviewFilter = "ALL" | "PENDING" | "APPROVED" | "FEATURED";

const EMPTY_FORM: CreateReviewPayload = {
  authorName: "",
  companyName: "",
  email: "",
  rating: 5,
  reviewText: "",
  platform: "GOOGLE",
  platformUrl: "",
  serviceUsed: "",
  publishConsent: true,
  approved: true,
  featured: false,
};

export default function ReviewListPage() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<ReviewFilter>("ALL");

  // Add / Edit review dialog state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formPayload, setFormPayload] = useState<CreateReviewPayload>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const fetchReviews = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await reviewApi.getAllReviews(0, 100);
      const data = res.data?.data?.content || res.data?.content || res.data || [];
      setReviews(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Failed to fetch reviews.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const openAddDialog = () => {
    setEditingId(null);
    setFormPayload(EMPTY_FORM);
    setIsDialogOpen(true);
  };

  const openEditDialog = (item: ReviewItem) => {
    setEditingId(item.id);
    setFormPayload({
      authorName: item.authorName || "",
      companyName: item.companyName || "",
      email: item.email || "",
      rating: item.rating || 5,
      reviewText: item.reviewText || "",
      platform: item.platform || "WEBSITE",
      platformUrl: item.platformUrl || "",
      serviceUsed: item.serviceUsed || "",
      publishConsent: item.publishConsent !== false,
      approved: Boolean(item.approved),
      featured: Boolean(item.featured),
    });
    setIsDialogOpen(true);
  };

  const handleToggleApproved = async (id: number) => {
    try {
      await reviewApi.toggleApproved(id);
      fetchReviews();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update approval status");
    }
  };

  const handleToggleFeatured = async (id: number) => {
    try {
      await reviewApi.toggleFeatured(id);
      fetchReviews();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update featured status");
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this review?")) return;
    try {
      await reviewApi.deleteReview(id);
      fetchReviews();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete review");
    }
  };

  const handleSaveReview = async () => {
    if (!formPayload.authorName.trim() || !formPayload.reviewText.trim()) {
      alert("Please enter author name and review text.");
      return;
    }
    setSubmitting(true);
    try {
      if (editingId !== null) {
        await reviewApi.updateReview(editingId, formPayload);
      } else {
        await reviewApi.createReview(formPayload);
      }
      setIsDialogOpen(false);
      setEditingId(null);
      setFormPayload(EMPTY_FORM);
      fetchReviews();
    } catch (err: any) {
      alert(err.response?.data?.message || err.message || "Failed to save review");
    } finally {
      setSubmitting(false);
    }
  };

  const getPlatformChip = (platform: ReviewPlatform) => {
    switch (platform) {
      case "GOOGLE":
        return <Chip icon={<GoogleIcon />} label="Google Review" color="error" size="small" variant="outlined" />;
      case "LINKEDIN":
        return <Chip icon={<LinkedInIcon />} label="LinkedIn Review" color="info" size="small" variant="outlined" />;
      case "WEBSITE":
        return <Chip icon={<LanguageIcon />} label="Website Review" color="success" size="small" variant="outlined" />;
      default:
        return <Chip icon={<RateReviewIcon />} label={platform || "Review"} color="default" size="small" variant="outlined" />;
    }
  };

  const approvedCount = reviews.filter((r) => r.approved).length;
  const pendingCount = reviews.filter((r) => !r.approved).length;
  const featuredCount = reviews.filter((r) => r.featured).length;

  const filteredReviews = useMemo(() => {
    switch (statusFilter) {
      case "PENDING":
        return reviews.filter((r) => !r.approved);
      case "APPROVED":
        return reviews.filter((r) => r.approved);
      case "FEATURED":
        return reviews.filter((r) => r.featured);
      default:
        return reviews;
    }
  }, [reviews, statusFilter]);

  if (loading && reviews.length === 0) {
    return (
      <PageLayout title="Reviews & Feedback Control" subtitle="Manage website testimonials and platform reviews">
        <LoadingScreen message="Loading reviews..." />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title="Reviews & Feedback Moderation"
      subtitle="Moderate website feedback submissions, approve public testimonials, and manage platform reviews"
      actions={
        <Box sx={{ display: "flex", gap: 2 }}>
          <IconButton onClick={fetchReviews} color="inherit" title="Refresh">
            <RefreshIcon />
          </IconButton>
          <AppButton variant="contained" startIcon={<AddIcon />} onClick={openAddDialog}>
            Add Manual Review
          </AppButton>
        </Box>
      }
    >
      {error && <ErrorState title="Error Loading Reviews" message={error} onRetry={fetchReviews} />}

      {/* Metrics Header */}
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(4, 1fr)" }, gap: 2.5, mb: 3 }}>
        <Card variant="outlined" sx={{ borderRadius: 2 }}>
          <CardContent sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <RateReviewIcon color="primary" sx={{ fontSize: 34 }} />
            <Box>
              <Typography variant="h5" fontWeight="bold">
                {reviews.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Reviews
              </Typography>
            </Box>
          </CardContent>
        </Card>

        <Card variant="outlined" sx={{ borderRadius: 2 }}>
          <CardContent sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <PendingActionsIcon color="info" sx={{ fontSize: 34 }} />
            <Box>
              <Typography variant="h5" fontWeight="bold" color="info.main">
                {pendingCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Pending Moderation
              </Typography>
            </Box>
          </CardContent>
        </Card>

        <Card variant="outlined" sx={{ borderRadius: 2 }}>
          <CardContent sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <CheckCircleIcon color="success" sx={{ fontSize: 34 }} />
            <Box>
              <Typography variant="h5" fontWeight="bold" color="success.main">
                {approvedCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Approved & Public
              </Typography>
            </Box>
          </CardContent>
        </Card>

        <Card variant="outlined" sx={{ borderRadius: 2 }}>
          <CardContent sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <VerifiedIcon color="warning" sx={{ fontSize: 34 }} />
            <Box>
              <Typography variant="h5" fontWeight="bold" color="warning.main">
                {featuredCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Featured Reviews
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Filter Tabs */}
      <Paper variant="outlined" sx={{ mb: 2, borderRadius: 2, px: 1 }}>
        <Tabs
          value={statusFilter}
          onChange={(_, val) => setStatusFilter(val)}
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab value="ALL" label={`All (${reviews.length})`} />
          <Tab value="PENDING" label={`Pending Approval (${pendingCount})`} />
          <Tab value="APPROVED" label={`Approved (${approvedCount})`} />
          <Tab value="FEATURED" label={`Featured (${featuredCount})`} />
        </Tabs>
      </Paper>

      {/* Reviews Table */}
      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
        <Table sx={{ minWidth: 820 }}>
          <TableHead sx={{ backgroundColor: "action.hover" }}>
            <TableRow>
              <TableCell sx={{ fontWeight: "bold" }}>Author & Contact</TableCell>
              <TableCell sx={{ fontWeight: "bold" }}>Platform & Consent</TableCell>
              <TableCell sx={{ fontWeight: "bold" }}>Rating</TableCell>
              <TableCell sx={{ fontWeight: "bold", maxWidth: 320 }}>Review Content</TableCell>
              <TableCell sx={{ fontWeight: "bold" }}>Approved</TableCell>
              <TableCell sx={{ fontWeight: "bold" }}>Featured</TableCell>
              <TableCell align="right" sx={{ fontWeight: "bold" }}>
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredReviews.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                  <Typography variant="body1" color="text.secondary">
                    No reviews match the selected filter.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              filteredReviews.map((item) => (
                <TableRow key={item.id} hover>
                  <TableCell>
                    <Typography variant="subtitle2" fontWeight="bold">
                      {item.authorName}
                    </Typography>
                    {item.companyName && (
                      <Typography variant="caption" color="text.secondary" display="block">
                        {item.companyName}
                      </Typography>
                    )}
                    {item.email && (
                      <Typography variant="caption" color="text.secondary" display="block">
                        {item.email}
                      </Typography>
                    )}
                    {item.serviceUsed && (
                      <Chip label={item.serviceUsed} size="small" variant="outlined" sx={{ mt: 0.5 }} />
                    )}
                    {item.createdAt && (
                      <Typography variant="caption" color="text.disabled" display="block" sx={{ mt: 0.5 }}>
                        {new Date(item.createdAt).toLocaleDateString()}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 0.75 }}>
                      {getPlatformChip(item.platform)}
                      <Chip
                        label={item.publishConsent !== false ? "Consent Given" : "Private Only"}
                        color={item.publishConsent !== false ? "primary" : "default"}
                        size="small"
                        variant="outlined"
                      />
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Rating value={item.rating} readOnly precision={0.5} size="small" />
                  </TableCell>
                  <TableCell sx={{ maxWidth: 320 }}>
                    <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
                      {item.reviewText}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Tooltip
                      title={
                        item.publishConsent === false && !item.approved
                          ? "Client did not check public consent"
                          : "Toggle public visibility on /feedback"
                      }
                    >
                      <Switch
                        checked={Boolean(item.approved)}
                        onChange={() => handleToggleApproved(item.id)}
                        color="success"
                        size="small"
                      />
                    </Tooltip>
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={Boolean(item.featured)}
                      onChange={() => handleToggleFeatured(item.id)}
                      color="warning"
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: "inline-flex", gap: 0.5 }}>
                      <Tooltip title="Edit Review">
                        <IconButton onClick={() => openEditDialog(item)} color="primary" size="small">
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete Review">
                        <IconButton onClick={() => handleDelete(item.id)} color="error" size="small">
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add / Edit Review Dialog */}
      <Dialog open={isDialogOpen} onClose={() => !submitting && setIsDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: "bold" }}>
          {editingId !== null ? "Edit Client Review" : "Add Manual / External Review"}
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2, pt: 1 }}>
            <TextField
              label="Author Name"
              fullWidth
              required
              value={formPayload.authorName}
              onChange={(e) => setFormPayload({ ...formPayload, authorName: e.target.value })}
            />
            <TextField
              label="Company / Business Name"
              fullWidth
              value={formPayload.companyName}
              onChange={(e) => setFormPayload({ ...formPayload, companyName: e.target.value })}
            />
            <TextField
              label="Email (Private)"
              fullWidth
              value={formPayload.email}
              onChange={(e) => setFormPayload({ ...formPayload, email: e.target.value })}
            />
            <FormControl fullWidth>
              <InputLabel>Platform Source</InputLabel>
              <Select
                value={formPayload.platform}
                label="Platform Source"
                onChange={(e) => setFormPayload({ ...formPayload, platform: e.target.value as ReviewPlatform })}
              >
                <MenuItem value="GOOGLE">Google Business Profile</MenuItem>
                <MenuItem value="WEBSITE">Website Feedback</MenuItem>
                <MenuItem value="LINKEDIN">LinkedIn Recommendation</MenuItem>
                <MenuItem value="TRUSTPILOT">Trustpilot</MenuItem>
                <MenuItem value="OTHER">Other Platform</MenuItem>
              </Select>
            </FormControl>
            <Box sx={{ pt: 0.5 }}>
              <Typography variant="caption" color="text.secondary" display="block">
                Star Rating (1 - 5)
              </Typography>
              <Rating
                value={formPayload.rating}
                onChange={(_, val) => setFormPayload({ ...formPayload, rating: val || 5 })}
              />
            </Box>
            <TextField
              label="Service Delivered"
              fullWidth
              placeholder="e.g. Webliix LaunchKit, Website Development"
              value={formPayload.serviceUsed}
              onChange={(e) => setFormPayload({ ...formPayload, serviceUsed: e.target.value })}
            />
            <Box sx={{ gridColumn: { xs: "1", sm: "1 / -1" } }}>
              <TextField
                label="Platform Profile/Review URL (Optional)"
                fullWidth
                placeholder="https://g.page/r/..."
                value={formPayload.platformUrl}
                onChange={(e) => setFormPayload({ ...formPayload, platformUrl: e.target.value })}
              />
            </Box>
            <Box sx={{ gridColumn: { xs: "1", sm: "1 / -1" } }}>
              <TextField
                label="Review Content"
                fullWidth
                required
                multiline
                rows={4}
                value={formPayload.reviewText}
                onChange={(e) => setFormPayload({ ...formPayload, reviewText: e.target.value })}
              />
            </Box>
            <Box sx={{ gridColumn: { xs: "1", sm: "1 / -1" }, display: "flex", flexWrap: "wrap", gap: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={Boolean(formPayload.approved)}
                    onChange={(e) => setFormPayload({ ...formPayload, approved: e.target.checked })}
                    color="success"
                  />
                }
                label="Approved (Show on Public Page)"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={Boolean(formPayload.featured)}
                    onChange={(e) => setFormPayload({ ...formPayload, featured: e.target.checked })}
                    color="warning"
                  />
                }
                label="Featured"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={Boolean(formPayload.publishConsent)}
                    onChange={(e) => setFormPayload({ ...formPayload, publishConsent: e.target.checked })}
                    color="primary"
                  />
                }
                label="Publish Consent"
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setIsDialogOpen(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveReview}
            disabled={submitting || !formPayload.authorName.trim() || !formPayload.reviewText.trim()}
          >
            {submitting ? "Saving..." : editingId !== null ? "Update Review" : "Save Review"}
          </Button>
        </DialogActions>
      </Dialog>
    </PageLayout>
  );
}
