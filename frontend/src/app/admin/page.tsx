"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Shield,
  Building2,
  RefreshCw,
  LogIn,
  Ban,
  CheckCircle,
  XCircle,
  Users,
  LayoutDashboard,
  Trash2,
  Calendar,
  MessageSquare,
  Eye,
  ArrowLeft,
  User,
  Clock,
  MapPin,
  Flag,
} from "lucide-react";
import {
  adminApi,
  commentsApi,
  type AdminDeletedComment,
  type AdminFlaggedComment,
  type AdminModerationReport,
  type AdminModerationUser,
  type AdminOrganization,
  type BackendEvent,
  type BackendComment,
} from "@/lib/api";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

type Tab = "organizations" | "moderation";

type OrgFilter = "all" | "pending" | "approved" | "banned";
type ViewMode = "list" | "org-detail" | "event-detail";

export default function AdminPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminUsername, setAdminUsername] = useState<string>("");
  const [availableAdmins, setAvailableAdmins] = useState<string[]>([]);
  const [apiReachable, setApiReachable] = useState<boolean | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("organizations");
  const [orgFilter, setOrgFilter] = useState<OrgFilter>("all");
  
  // View state
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [selectedOrg, setSelectedOrg] = useState<AdminOrganization | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<BackendEvent | null>(null);
  const [orgEvents, setOrgEvents] = useState<BackendEvent[]>([]);
  const [eventComments, setEventComments] = useState<BackendComment[]>([]);
  const [orgDetailLoading, setOrgDetailLoading] = useState(false);
  const [eventDetailLoading, setEventDetailLoading] = useState(false);

  // Login form state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // Organizations state
  const [organizations, setOrganizations] = useState<AdminOrganization[]>([]);
  const [orgsLoading, setOrgsLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Moderation state
  const [moderationLoading, setModerationLoading] = useState(false);
  const [moderationUsers, setModerationUsers] = useState<AdminModerationUser[]>([]);
  const [deletedComments, setDeletedComments] = useState<AdminDeletedComment[]>([]);
  const [flaggedComments, setFlaggedComments] = useState<AdminFlaggedComment[]>([]);
  const [reports, setReports] = useState<AdminModerationReport[]>([]);
  const [reportStatusFilter, setReportStatusFilter] = useState<"ALL" | "OPEN" | "REVIEWED" | "RESOLVED">("OPEN");
  const [userActionLoading, setUserActionLoading] = useState<string | null>(null);
  const [reportActionLoading, setReportActionLoading] = useState<string | null>(null);
  const [commentActionLoading, setCommentActionLoading] = useState<string | null>(null);

  // Define loadOrganizations before useEffect that uses it
  const loadOrganizations = useCallback(async (admin: string) => {
    setOrgsLoading(true);
    try {
      const data = await adminApi.listOrganizations(admin);
      setOrganizations(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to load organizations:", error);
      toast.error("Failed to load organizations");
    } finally {
      setOrgsLoading(false);
    }
  }, []);

  const loadModerationData = useCallback(async (admin: string) => {
    setModerationLoading(true);
    try {
      const [users, deletedResponse, flaggedResponse, reportsResponse] = await Promise.all([
        adminApi.listModerationUsers(admin),
        adminApi.listDeletedComments(admin, 1, 50),
        adminApi.listFlaggedComments(admin, 50),
        adminApi.listReports(admin, { page: 1, limit: 100 }),
      ]);

      setModerationUsers(Array.isArray(users) ? users : []);
      setDeletedComments(Array.isArray(deletedResponse?.data) ? deletedResponse.data : []);
      setFlaggedComments(Array.isArray(flaggedResponse?.data) ? flaggedResponse.data : []);
      setReports(Array.isArray(reportsResponse?.data) ? reportsResponse.data : []);
    } catch (error) {
      console.error("Failed to load moderation data:", error);
      toast.error("Failed to load moderation data");
    } finally {
      setModerationLoading(false);
    }
  }, []);

  useEffect(() => {
    let isCancelled = false;

    const loadAdmins = async () => {
      try {
        const response = await fetch(`${API_URL}/admin/list`);
        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(data.message || "Could not load admins");
        }

        if (!isCancelled) {
          setAvailableAdmins(Array.isArray(data.admins) ? data.admins : []);
          setApiReachable(true);
        }
      } catch {
        if (!isCancelled) {
          setApiReachable(false);
        }
      }
    };

    void loadAdmins();

    // Check for stored admin session and verify it with backend.
    const restoreSession = async () => {
      const storedAdmin = localStorage.getItem("adminUsername");
      if (!storedAdmin) {
        if (!isCancelled) {
          setCheckingSession(false);
        }
        return;
      }

      try {
        const verifyResponse = await fetch(`${API_URL}/admin/verify`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: storedAdmin }),
        });
        const verifyData = await verifyResponse.json().catch(() => ({}));

        if (verifyResponse.ok && verifyData?.isAdmin) {
          if (isCancelled) {
            return;
          }
          setAdminUsername(storedAdmin);
          setIsAdmin(true);
          await loadOrganizations(storedAdmin);
        } else {
          if (isCancelled) {
            return;
          }
          localStorage.removeItem("adminUsername");
          setIsAdmin(false);
          setAdminUsername("");
        }
      } catch {
        if (isCancelled) {
          return;
        }
        localStorage.removeItem("adminUsername");
        setIsAdmin(false);
        setAdminUsername("");
      } finally {
        if (!isCancelled) {
          setCheckingSession(false);
        }
      }
    };

    void restoreSession();

    return () => {
      isCancelled = true;
    };
  }, [loadOrganizations]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      toast.error("Please enter username and password");
      return;
    }

    setLoading(true);
    try {
      const apiBases = [API_URL];
      if (typeof window !== "undefined") {
        const fallbackApiBase = `${window.location.protocol}//${window.location.hostname}:4000/api/v1`;
        if (!apiBases.includes(fallbackApiBase)) {
          apiBases.push(fallbackApiBase);
        }
      }

      let lastError: Error | null = null;

      for (const apiBase of apiBases) {
        try {
          const response = await fetch(`${apiBase}/admin/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: username.trim(), password }),
          });

          const data = await response.json().catch(() => ({}));

          if (!response.ok) {
            throw new Error(data.message || "Invalid credentials");
          }

          setAdminUsername(data.username);
          setIsAdmin(true);
          localStorage.setItem("adminUsername", data.username); // Persist session
          toast.success(`Welcome, ${data.username}!`);
          await loadOrganizations(data.username);
          return;
        } catch (error) {
          const normalizedError =
            error instanceof Error ? error : new Error("Login failed");
          lastError = normalizedError;

          if (!(error instanceof TypeError)) {
            break;
          }
        }
      }

      throw lastError ?? new Error("Login failed");
    } catch (error) {
      console.error("Admin login failed:", error);
      toast.error(error instanceof Error ? error.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleBan = async (orgId: string, orgName: string) => {
    if (!confirm(`Are you sure you want to ban "${orgName}"? This will also ban the user account.`)) {
      return;
    }
    setActionLoading(orgId);
    try {
      await adminApi.banOrganization(orgId, adminUsername);
      toast.success(`"${orgName}" has been banned`);
      await loadOrganizations(adminUsername);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to ban organization");
    } finally {
      setActionLoading(null);
    }
  };

  const handleUnban = async (orgId: string, orgName: string) => {
    if (!confirm(`Are you sure you want to unban "${orgName}"? This will restore the user account.`)) {
      return;
    }
    setActionLoading(orgId);
    try {
      await adminApi.unbanOrganization(orgId, adminUsername);
      toast.success(`"${orgName}" has been unbanned`);
      await loadOrganizations(adminUsername);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to unban organization");
    } finally {
      setActionLoading(null);
    }
  };

  const filteredOrganizations = organizations.filter((org) => {
    if (orgFilter === "all") return true;
    if (orgFilter === "banned") return org.user?.isBanned;
    if (orgFilter === "pending") return org.approvalStatus === "PENDING";
    if (orgFilter === "approved") return org.approvalStatus === "APPROVED" && !org.user?.isBanned;
    return true;
  });

  const filteredReports = reports.filter((report) => {
    if (reportStatusFilter === "ALL") {
      return true;
    }

    return report.status === reportStatusFilter;
  });

  const messageReports = filteredReports.filter(
    (report) => report.targetType === "MESSAGE",
  );

  const bannedUsers = moderationUsers.filter((user) => user.isBanned);
  const activeModerationUsers = moderationUsers.filter((user) => {
    const now = Date.now();
    const timeoutActive = Boolean(
      user.commentTimeoutUntil && new Date(user.commentTimeoutUntil).getTime() > now,
    );
    const commentBanActive = Boolean(
      user.commentBanUntil && new Date(user.commentBanUntil).getTime() > now,
    );

    return user.isBanned || timeoutActive || commentBanActive;
  });

  const handleReview = async (orgId: string, orgName: string, status: "APPROVED" | "REJECTED") => {
    setActionLoading(orgId);
    try {
      await adminApi.reviewOrganization(orgId, status, adminUsername);
      toast.success(`"${orgName}" has been ${status.toLowerCase()}`);
      await loadOrganizations(adminUsername);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update organization");
    } finally {
      setActionLoading(null);
    }
  };

  const handleBanUser = async (user: AdminModerationUser) => {
    const userLabel = user.username || `${user.firstName} ${user.lastName}`;
    if (!confirm(`Ban user "${userLabel}"?`)) {
      return;
    }

    setUserActionLoading(user.id);
    try {
      await adminApi.banUser(user.id, adminUsername);
      toast.success(`User "${userLabel}" has been banned`);
      await loadModerationData(adminUsername);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to ban user");
    } finally {
      setUserActionLoading(null);
    }
  };

  const handleUnbanUser = async (user: AdminModerationUser) => {
    const userLabel = user.username || `${user.firstName} ${user.lastName}`;
    if (!confirm(`Unban user "${userLabel}"?`)) {
      return;
    }

    setUserActionLoading(user.id);
    try {
      await adminApi.unbanUser(user.id, adminUsername);
      toast.success(`User "${userLabel}" has been unbanned`);
      await loadModerationData(adminUsername);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to unban user");
    } finally {
      setUserActionLoading(null);
    }
  };

  const handleUpdateReportStatus = async (
    reportId: string,
    status: "OPEN" | "REVIEWED" | "RESOLVED",
  ) => {
    setReportActionLoading(reportId);
    try {
      await adminApi.updateReportStatus(reportId, status, adminUsername);
      toast.success(`Report status updated to ${status}`);
      await loadModerationData(adminUsername);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update report status");
    } finally {
      setReportActionLoading(null);
    }
  };

  const handleRevertModerationByUserId = async (
    userId: string,
    userLabel: string,
    resetHistory = false,
  ) => {
    const confirmMessage = resetHistory
      ? `Revert actions and reset moderation history for "${userLabel}"?`
      : `Revert active moderation actions for "${userLabel}"?`;

    if (!confirm(confirmMessage)) {
      return;
    }

    setUserActionLoading(userId);
    try {
      const response = await adminApi.revertUserModeration(userId, adminUsername, {
        resetHistory,
      });
      toast.success(response.message);
      await loadModerationData(adminUsername);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to revert moderation actions");
    } finally {
      setUserActionLoading(null);
    }
  };

  const handleRevertUserModeration = async (
    user: AdminModerationUser,
    resetHistory = false,
  ) => {
    const userLabel = user.username || `${user.firstName} ${user.lastName}`;
    await handleRevertModerationByUserId(user.id, userLabel, resetHistory);
  };

  const handleRestoreDeletedComment = async (commentId: string) => {
    if (!confirm("Restore this comment?")) {
      return;
    }

    setCommentActionLoading(commentId);
    try {
      const response = await adminApi.restoreDeletedComment(commentId, adminUsername);
      toast.success(response.message);
      await loadModerationData(adminUsername);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to restore comment");
    } finally {
      setCommentActionLoading(null);
    }
  };

  // View org details
  const handleViewOrg = async (org: AdminOrganization) => {
    setSelectedOrg(org);
    setViewMode("org-detail");
    setOrgDetailLoading(true);
    try {
      const data = await adminApi.getOrgDetails(org.id, adminUsername);
      setSelectedOrg(data);
      setOrgEvents(data.events || []);
    } catch (error) {
      console.error("Failed to load org details:", error);
      toast.error("Failed to load organization details");
    } finally {
      setOrgDetailLoading(false);
    }
  };

  // View event details
  const handleViewEvent = async (event: BackendEvent) => {
    setSelectedEvent(event);
    setViewMode("event-detail");
    setEventDetailLoading(true);
    try {
      const response = await commentsApi.listByEvent(event.id, 1, 50);
      setEventComments(response.data || []);
    } catch (error) {
      console.error("Failed to load event comments:", error);
      toast.error("Failed to load event comments");
    } finally {
      setEventDetailLoading(false);
    }
  };

  // Delete comment
  const handleDeleteComment = async (commentId: string) => {
    if (!confirm("Are you sure you want to delete this comment?")) {
      return;
    }
    try {
      await adminApi.deleteComment(commentId, adminUsername);
      toast.success("Comment deleted");
      // Refresh comments
      if (selectedEvent) {
        const response = await commentsApi.listByEvent(selectedEvent.id, 1, 50);
        setEventComments(response.data || []);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete comment");
    }
  };

  // Go back to list
  const handleBackToList = () => {
    setViewMode("list");
    setSelectedOrg(null);
    setSelectedEvent(null);
    setOrgEvents([]);
    setEventComments([]);
  };

  // Go back from event to org
  const handleBackToOrg = () => {
    setViewMode("org-detail");
    setSelectedEvent(null);
    setEventComments([]);
  };

  const getStatusBadge = (status: string, isBanned?: boolean) => {
    if (isBanned) {
      return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"><Ban className="w-3 h-3" /> Banned</span>;
    }
    switch (status) {
      case "APPROVED":
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"><CheckCircle className="w-3 h-3" /> Approved</span>;
      case "PENDING":
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"><RefreshCw className="w-3 h-3" /> Pending</span>;
      case "REJECTED":
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"><XCircle className="w-3 h-3" /> Rejected</span>;
      default:
        return <span className="text-xs text-muted-foreground">{status}</span>;
    }
  };

  // Show loading spinner while checking session or loading
  if (loading || checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <RefreshCw className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Show login form if not authenticated (and not checking)
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-2xl font-bold">Admin Login</h1>
            <p className="text-muted-foreground text-sm mt-1">Enter your admin credentials</p>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4 bg-card p-6 rounded-xl border shadow-sm">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                placeholder="Admin username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              {availableAdmins.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {availableAdmins.map((name) => (
                    <button
                      key={name}
                      type="button"
                      className="text-xs rounded-full border px-2 py-0.5 hover:bg-muted"
                      onClick={() => setUsername(name)}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <LogIn className="w-4 h-4 mr-2" />
              )}
              {loading ? "Logging in..." : "Login as Admin"}
            </Button>
            {apiReachable === false && (
              <p className="text-xs text-destructive">
                Cannot reach API at {API_URL}. Make sure backend is running on port 4000.
              </p>
            )}
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            <Button variant="link" size="sm" onClick={() => router.push("/")}>
              ← Back to Home
            </Button>
          </p>
        </div>
      </div>
    );
  }

  // ORGANIZATION DETAIL VIEW
  if (viewMode === "org-detail" && selectedOrg) {
    return (
      <div className="min-h-screen bg-background">
        {/* Header */}
        <div className="border-b bg-card">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon" onClick={handleBackToList}>
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                <div>
                  <h1 className="text-xl font-bold">{selectedOrg.name}</h1>
                  <p className="text-sm text-muted-foreground">Organization Details</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => loadOrganizations(adminUsername)}>
                  <RefreshCw className="w-4 h-4 mr-1" />
                  Refresh
                </Button>
                <Button variant="outline" size="sm" onClick={() => { setIsAdmin(false); localStorage.removeItem("adminUsername"); }}>
                  Logout
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-6 max-w-5xl">
          {orgDetailLoading ? (
            <div className="flex items-center justify-center py-12">
              <RefreshCw className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="space-y-6">
              {/* Organization Info */}
              <div className="bg-card border rounded-lg p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-lg font-semibold mb-2">Organization Information</h2>
                    <p className="text-muted-foreground">{selectedOrg.description || "No description"}</p>
                    <div className="flex gap-4 mt-4 text-sm">
                      <span>Status: {getStatusBadge(selectedOrg.approvalStatus, selectedOrg.user?.isBanned)}</span>
                      <span className="text-muted-foreground">Created: {new Date(selectedOrg.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Owner Info */}
              <div className="bg-card border rounded-lg p-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Owner
                </h2>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{selectedOrg.user?.firstName} {selectedOrg.user?.lastName}</p>
                    <p className="text-sm text-muted-foreground">@{selectedOrg.user?.username}</p>
                    <p className="text-sm text-muted-foreground">{selectedOrg.user?.email}</p>
                  </div>
                </div>
              </div>

              {/* Events List */}
              <div className="bg-card border rounded-lg p-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Events ({orgEvents.length})
                </h2>
                {orgEvents.length === 0 ? (
                  <p className="text-muted-foreground">No events created yet.</p>
                ) : (
                  <div className="space-y-3">
                    {orgEvents.map((event) => (
                      <div
                        key={event.id}
                        className="border rounded-lg p-4 hover:bg-muted/50 cursor-pointer transition-colors"
                        onClick={() => handleViewEvent(event)}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-medium">{event.title}</h3>
                            <p className="text-sm text-muted-foreground line-clamp-1">{event.description}</p>
                            <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {new Date(event.startTime).toLocaleDateString()}
                              </span>
                              <span className="flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {event.locationType}
                              </span>
                              <span className="flex items-center gap-1">
                                <Users className="w-3 h-3" />
                                {(event as any)._count?.bookings || 0} bookings
                              </span>
                              <span className="flex items-center gap-1">
                                <MessageSquare className="w-3 h-3" />
                                {(event as any)._count?.comments || 0} comments
                              </span>
                            </div>
                          </div>
                          <Button size="sm" variant="ghost">
                            <Eye className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // EVENT DETAIL VIEW
  if (viewMode === "event-detail" && selectedEvent) {
    return (
      <div className="min-h-screen bg-background">
        {/* Header */}
        <div className="border-b bg-card">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon" onClick={selectedOrg ? handleBackToOrg : handleBackToList}>
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                <div>
                  <h1 className="text-xl font-bold">{selectedEvent.title}</h1>
                  <p className="text-sm text-muted-foreground">Event Details</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => selectedEvent && handleViewEvent(selectedEvent)}>
                  <RefreshCw className="w-4 h-4 mr-1" />
                  Refresh
                </Button>
                <Button variant="outline" size="sm" onClick={() => { setIsAdmin(false); localStorage.removeItem("adminUsername"); }}>
                  Logout
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-6 max-w-5xl">
          {eventDetailLoading ? (
            <div className="flex items-center justify-center py-12">
              <RefreshCw className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="space-y-6">
              {/* Event Info */}
              <div className="bg-card border rounded-lg p-6">
                <h2 className="text-lg font-semibold mb-2">Event Information</h2>
                <p className="text-muted-foreground">{selectedEvent.description || "No description"}</p>
                <div className="flex flex-wrap gap-4 mt-4 text-sm">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    {new Date(selectedEvent.startTime).toLocaleString()}
                  </span>
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    {selectedEvent.locationType === "ONLINE" ? "Online" : selectedEvent.location || "Physical Location"}
                  </span>
                  <span className="text-muted-foreground">
                    Type: {selectedEvent.type}
                  </span>
                  <span className="text-muted-foreground">
                    Status: {selectedEvent.status}
                  </span>
                  {selectedEvent.capacity && (
                    <span className="text-muted-foreground">
                      Capacity: {selectedEvent.remainingCapacity} / {selectedEvent.capacity} remaining
                    </span>
                  )}
                </div>
              </div>

              {/* Comments Section */}
              <div className="bg-card border rounded-lg p-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  Comments ({eventComments.length})
                </h2>
                {eventComments.length === 0 ? (
                  <p className="text-muted-foreground">No comments yet.</p>
                ) : (
                  <div className="space-y-4">
                    {eventComments.map((comment) => (
                      <div key={comment.id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                              <User className="w-4 h-4 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium text-sm">{comment.username}</p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(comment.createdAt).toLocaleString()}
                              </p>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDeleteComment(comment.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                        <p className="mt-3 text-sm">{comment.content}</p>
                        {comment.voteScore !== undefined && (
                          <p className="mt-2 text-xs text-muted-foreground">
                            Score: {comment.voteScore} votes
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // LIST VIEW (default)
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Admin Panel</h1>
                <p className="text-sm text-muted-foreground">Logged in as <span className="font-medium text-foreground">{adminUsername}</span></p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (activeTab === "organizations") {
                    void loadOrganizations(adminUsername);
                  } else {
                    void loadModerationData(adminUsername);
                  }
                }}
                disabled={activeTab === "organizations" ? orgsLoading : moderationLoading}
              >
                <RefreshCw
                  className={`w-4 h-4 mr-1 ${
                    (activeTab === "organizations" ? orgsLoading : moderationLoading)
                      ? "animate-spin"
                      : ""
                  }`}
                />
                Refresh
              </Button>
              <Button variant="outline" size="sm" onClick={() => { setIsAdmin(false); setOrganizations([]); localStorage.removeItem("adminUsername"); }}>
                Logout
              </Button>
              <Button variant="outline" size="sm" onClick={() => router.push("/")}>
                Back to Home
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-6 max-w-5xl">
        <div className="mb-6 flex gap-2">
          <Button
            size="sm"
            variant={activeTab === "organizations" ? "default" : "outline"}
            onClick={() => {
              setActiveTab("organizations");
              void loadOrganizations(adminUsername);
            }}
          >
            <Building2 className="w-4 h-4 mr-2" />
            Organizations
          </Button>
          <Button
            size="sm"
            variant={activeTab === "moderation" ? "default" : "outline"}
            onClick={() => {
              setActiveTab("moderation");
              void loadModerationData(adminUsername);
            }}
          >
            <Shield className="w-4 h-4 mr-2" />
            Moderation
          </Button>
        </div>

        {activeTab === "organizations" ? (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-muted-foreground" />
                <h2 className="text-lg font-semibold">Organizations</h2>
                <span className="text-sm text-muted-foreground">({filteredOrganizations.length})</span>
              </div>
              <div className="flex gap-1 bg-muted p-1 rounded-lg">
                {(["all", "pending", "approved", "banned"] as OrgFilter[]).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setOrgFilter(filter)}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                      orgFilter === filter
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {filter.charAt(0).toUpperCase() + filter.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {orgsLoading ? (
              <div className="bg-card border rounded-lg p-12 text-center">
                <RefreshCw className="w-8 h-8 animate-spin text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Loading organizations...</p>
              </div>
            ) : filteredOrganizations.length === 0 ? (
              <div className="bg-card border rounded-lg p-12 text-center">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-1">No Organizations</h3>
                <p className="text-sm text-muted-foreground">No {orgFilter !== "all" ? orgFilter : ""} organizations found.</p>
              </div>
            ) : (
              <div className="bg-card border rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left py-3 px-4 font-medium">Organization</th>
                        <th className="text-left py-3 px-4 font-medium">Owner</th>
                        <th className="text-left py-3 px-4 font-medium">Email</th>
                        <th className="text-left py-3 px-4 font-medium">Status</th>
                        <th className="text-left py-3 px-4 font-medium">Created</th>
                        <th className="text-right py-3 px-4 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrganizations.map((org) => (
                        <tr key={org.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                          <td className="py-3 px-4">
                            <div
                              className="cursor-pointer"
                              onClick={() => handleViewOrg(org)}
                            >
                              <p className="font-medium hover:text-primary hover:underline">{org.name}</p>
                              {org.description && (
                                <p className="text-xs text-muted-foreground line-clamp-1">{org.description}</p>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <p className="text-sm">
                              {org.user?.firstName} {org.user?.lastName}
                            </p>
                            {org.user?.username && (
                              <p className="text-xs text-muted-foreground">@{org.user.username}</p>
                            )}
                          </td>
                          <td className="py-3 px-4 text-muted-foreground">
                            {org.user?.email}
                          </td>
                          <td className="py-3 px-4">
                            {getStatusBadge(org.approvalStatus, org.user?.isBanned)}
                          </td>
                          <td className="py-3 px-4 text-muted-foreground">
                            {new Date(org.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-end gap-2">
                              {org.approvalStatus === "PENDING" && (
                                <>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-950/20"
                                    onClick={() => handleReview(org.id, org.name, "APPROVED")}
                                    disabled={actionLoading === org.id}
                                  >
                                    <CheckCircle className="w-3.5 h-3.5 mr-1" />
                                    Approve
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="text-orange-600 hover:text-orange-700 hover:bg-orange-50 dark:hover:bg-orange-950/20"
                                    onClick={() => handleReview(org.id, org.name, "REJECTED")}
                                    disabled={actionLoading === org.id}
                                  >
                                    <XCircle className="w-3.5 h-3.5 mr-1" />
                                    Reject
                                  </Button>
                                </>
                              )}
                              {org.approvalStatus === "APPROVED" && !org.user?.isBanned && (
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleBan(org.id, org.name)}
                                  disabled={actionLoading === org.id}
                                >
                                  {actionLoading === org.id ? (
                                    <RefreshCw className="w-3.5 h-3.5 mr-1 animate-spin" />
                                  ) : (
                                    <Ban className="w-3.5 h-3.5 mr-1" />
                                  )}
                                  Ban
                                </Button>
                              )}
                              {org.user?.isBanned && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-950/20"
                                  onClick={() => handleUnban(org.id, org.name)}
                                  disabled={actionLoading === org.id}
                                >
                                  {actionLoading === org.id ? (
                                    <RefreshCw className="w-3.5 h-3.5 mr-1 animate-spin" />
                                  ) : (
                                    <CheckCircle className="w-3.5 h-3.5 mr-1" />
                                  )}
                                  Unban
                                </Button>
                              )}
                              {org.approvalStatus === "REJECTED" && !org.user?.isBanned && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-950/20"
                                  onClick={() => handleReview(org.id, org.name, "APPROVED")}
                                  disabled={actionLoading === org.id}
                                >
                                  <CheckCircle className="w-3.5 h-3.5 mr-1" />
                                  Approve
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        ) : moderationLoading ? (
          <div className="bg-card border rounded-lg p-12 text-center">
            <RefreshCw className="w-8 h-8 animate-spin text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Loading moderation data...</p>
          </div>
        ) : (
          <div className="space-y-6">
            <section className="bg-card border rounded-lg p-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold">Users Moderation</h2>
                <p className="text-sm text-muted-foreground">
                  {bannedUsers.length} site bans / {activeModerationUsers.length} active restrictions / {moderationUsers.length} total users
                </p>
              </div>
              {moderationUsers.length === 0 ? (
                <p className="text-sm text-muted-foreground">No users found.</p>
              ) : (
                <div className="space-y-2 max-h-[22rem] overflow-y-auto">
                  {moderationUsers.map((user) => {
                    const userLabel = user.username || `${user.firstName} ${user.lastName}`;
                    const now = Date.now();
                    const timeoutActive = Boolean(
                      user.commentTimeoutUntil && new Date(user.commentTimeoutUntil).getTime() > now,
                    );
                    const commentBanActive = Boolean(
                      user.commentBanUntil && new Date(user.commentBanUntil).getTime() > now,
                    );
                    const hasActiveRestrictions = user.isBanned || timeoutActive || commentBanActive;

                    return (
                      <div key={user.id} className="border rounded-md p-3 flex items-center justify-between gap-3">
                        <div>
                          <p className="font-medium text-sm">{userLabel}</p>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                          <p className="text-xs text-muted-foreground">
                            Offenses: {user.moderationOffenseCount} • Score: {user.moderationScore}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {[
                              user.isBanned ? "SITE_BAN" : null,
                              commentBanActive && user.commentBanUntil
                                ? `COMMENT_BAN until ${new Date(user.commentBanUntil).toLocaleString()}`
                                : null,
                              timeoutActive && user.commentTimeoutUntil
                                ? `TIMEOUT until ${new Date(user.commentTimeoutUntil).toLocaleString()}`
                                : null,
                            ]
                              .filter(Boolean)
                              .join(" • ") || "No active moderation restriction"}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap justify-end">
                          {user.isBanned ? (
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-green-600 hover:text-green-700"
                              disabled={userActionLoading === user.id}
                              onClick={() => void handleUnbanUser(user)}
                            >
                              {userActionLoading === user.id ? "..." : "Unban"}
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="destructive"
                              disabled={userActionLoading === user.id || user.role === "SUPER_ADMIN"}
                              onClick={() => void handleBanUser(user)}
                            >
                              {userActionLoading === user.id ? "..." : "Ban"}
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={
                              userActionLoading === user.id ||
                              user.role === "SUPER_ADMIN" ||
                              !hasActiveRestrictions
                            }
                            onClick={() => void handleRevertUserModeration(user, false)}
                          >
                            {userActionLoading === user.id ? "..." : "Revert Actions"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={userActionLoading === user.id || user.role === "SUPER_ADMIN"}
                            onClick={() => void handleRevertUserModeration(user, true)}
                          >
                            {userActionLoading === user.id ? "..." : "Reset History"}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="bg-card border rounded-lg p-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold">Reports</h2>
                <div className="flex gap-1 bg-muted p-1 rounded-lg">
                  {(["ALL", "OPEN", "REVIEWED", "RESOLVED"] as const).map((status) => (
                    <button
                      key={status}
                      onClick={() => setReportStatusFilter(status)}
                      className={`px-2 py-1 text-xs rounded-md ${
                        reportStatusFilter === status
                          ? "bg-background text-foreground"
                          : "text-muted-foreground"
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
              {filteredReports.length === 0 ? (
                <p className="text-sm text-muted-foreground">No reports found.</p>
              ) : (
                <div className="space-y-2 max-h-[24rem] overflow-y-auto">
                  {filteredReports.map((report) => (
                    <div key={report.id} className="border rounded-md p-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-medium">
                            {report.targetType} report • {report.status}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Reporter: {report.reporter.username || `${report.reporter.firstName} ${report.reporter.lastName}`}
                          </p>
                        </div>
                        <div className="flex gap-1">
                          {(["OPEN", "REVIEWED", "RESOLVED"] as const).map((status) => (
                            <Button
                              key={status}
                              size="sm"
                              variant={report.status === status ? "default" : "outline"}
                              disabled={reportActionLoading === report.id || report.status === status}
                              onClick={() => void handleUpdateReportStatus(report.id, status)}
                            >
                              {status}
                            </Button>
                          ))}
                        </div>
                      </div>
                      <p className="text-sm mt-2">{report.reason}</p>
                      {report.targetType === "MESSAGE" && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {(report.target as { content?: string } | null)?.content || "Message content unavailable"}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="bg-card border rounded-lg p-6">
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Flag className="w-4 h-4" />
                Flagged Comments ({flaggedComments.length})
              </h2>
              {flaggedComments.length === 0 ? (
                <p className="text-sm text-muted-foreground">No moderation-flagged comments found.</p>
              ) : (
                <div className="space-y-2 max-h-[18rem] overflow-y-auto">
                  {flaggedComments.map((item) => {
                    const flaggedComment = item.comment;

                    return (
                      <div key={item.id} className="border rounded-md p-3">
                        <p className="text-sm font-medium">{item.action || "FLAGGED"}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.user.username || `${item.user.firstName} ${item.user.lastName}`}
                        </p>
                        <p className="text-sm mt-1">{item.reason || "No reason provided"}</p>
                        {flaggedComment && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Event: {flaggedComment.event.title}
                          </p>
                        )}
                        {flaggedComment?.content && (
                          <p className="text-sm mt-1">{flaggedComment.content}</p>
                        )}
                        <div className="mt-2 flex items-center gap-2 flex-wrap">
                          {flaggedComment?.isDeleted && (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={commentActionLoading === flaggedComment.id}
                              onClick={() => void handleRestoreDeletedComment(flaggedComment.id)}
                            >
                              {commentActionLoading === flaggedComment.id ? "..." : "Restore Comment"}
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={userActionLoading === item.user.id}
                            onClick={() =>
                              void handleRevertModerationByUserId(
                                item.user.id,
                                item.user.username || `${item.user.firstName} ${item.user.lastName}`,
                                false,
                              )
                            }
                          >
                            {userActionLoading === item.user.id ? "..." : "Revert User Actions"}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="bg-card border rounded-lg p-6">
              <h2 className="text-lg font-semibold mb-3">Deleted Comments ({deletedComments.length})</h2>
              {deletedComments.length === 0 ? (
                <p className="text-sm text-muted-foreground">No deleted comments found.</p>
              ) : (
                <div className="space-y-2 max-h-[18rem] overflow-y-auto">
                  {deletedComments.map((entry) => (
                    <div key={entry.id} className="border rounded-md p-3 flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium">{entry.comment.event.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {entry.comment.username} • {new Date(entry.deletedAt).toLocaleString()}
                        </p>
                        <p className="text-sm mt-1">{entry.comment.content}</p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={commentActionLoading === entry.comment.id}
                        onClick={() => void handleRestoreDeletedComment(entry.comment.id)}
                      >
                        {commentActionLoading === entry.comment.id ? "..." : "Restore"}
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {messageReports.length > 0 && (
              <section className="bg-card border rounded-lg p-6">
                <h2 className="text-lg font-semibold mb-3">Reported Messages ({messageReports.length})</h2>
                <div className="space-y-2 max-h-[18rem] overflow-y-auto">
                  {messageReports.map((report) => (
                    <div key={report.id} className="border rounded-md p-3">
                      <p className="text-sm font-medium">{report.status}</p>
                      <p className="text-xs text-muted-foreground">{report.reason}</p>
                      <p className="text-sm mt-1">
                        {(report.target as { content?: string } | null)?.content || "Message content unavailable"}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
