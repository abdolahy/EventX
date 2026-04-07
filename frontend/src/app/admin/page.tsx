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
} from "lucide-react";
import {
  adminApi,
  commentsApi,
  type AdminDeletedComment,
  type AdminOrganization,
  type BackendEvent,
  type BackendComment,
} from "@/lib/api";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

type OrgFilter = "all" | "pending" | "approved" | "banned";
type ViewMode = "list" | "org-detail" | "event-detail";
type DashboardTab = "organizations" | "users";
type DeletedCommentStatusFilter =
  | "ALL"
  | "PENDING"
  | "APPROVED"
  | "REVERTED"
  | "AUTO_APPROVED";

export default function AdminPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminUsername, setAdminUsername] = useState<string>("");
  const [availableAdmins, setAvailableAdmins] = useState<string[]>([]);
  const [apiReachable, setApiReachable] = useState<boolean | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [orgFilter, setOrgFilter] = useState<OrgFilter>("all");
  const [activeTab, setActiveTab] = useState<DashboardTab>("organizations");
  const [deletedComments, setDeletedComments] = useState<AdminDeletedComment[]>([]);
  const [deletedCommentsLoading, setDeletedCommentsLoading] = useState(false);
  const [deletedCommentActionLoadingId, setDeletedCommentActionLoadingId] =
    useState<string | null>(null);
  const [deletedCommentStatusFilter, setDeletedCommentStatusFilter] =
    useState<DeletedCommentStatusFilter>("PENDING");
  const [countdownNow, setCountdownNow] = useState(() => Date.now());
  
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

  const loadDeletedComments = useCallback(
    async (admin: string, status: DeletedCommentStatusFilter) => {
      setDeletedCommentsLoading(true);
      try {
        const data = await adminApi.listDeletedComments(admin, status);
        setDeletedComments(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to load deleted comments:", error);
        toast.error("Failed to load deleted comments");
      } finally {
        setDeletedCommentsLoading(false);
      }
    },
    []
  );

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

    // Check for stored admin session
    const storedAdmin = localStorage.getItem("adminUsername");
    if (storedAdmin) {
      setAdminUsername(storedAdmin);
      setIsAdmin(true);
      void loadOrganizations(storedAdmin);
    }
    setCheckingSession(false);

    return () => {
      isCancelled = true;
    };
  }, [loadOrganizations]);

  useEffect(() => {
    if (!isAdmin || !adminUsername || activeTab !== "users") {
      return;
    }

    void loadDeletedComments(adminUsername, deletedCommentStatusFilter);
  }, [
    isAdmin,
    adminUsername,
    activeTab,
    deletedCommentStatusFilter,
    loadDeletedComments,
  ]);

  useEffect(() => {
    if (activeTab !== "users") {
      return;
    }

    const intervalId = window.setInterval(() => {
      setCountdownNow(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [activeTab]);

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

  const handleReviewDeletedComment = async (
    commentId: string,
    action: "APPROVE" | "REVERT"
  ) => {
    setDeletedCommentActionLoadingId(commentId);
    try {
      await adminApi.reviewDeletedComment(commentId, action, adminUsername);
      toast.success(
        action === "APPROVE"
          ? "Penalty approved and applied"
          : "Comment reverted and penalty skipped"
      );
      await loadDeletedComments(adminUsername, deletedCommentStatusFilter);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to review comment"
      );
    } finally {
      setDeletedCommentActionLoadingId(null);
    }
  };

  const formatTimeRemaining = (reviewDeadlineAt: string | null) => {
    if (!reviewDeadlineAt) {
      return "No deadline";
    }

    const remainingMs = Math.max(0, new Date(reviewDeadlineAt).getTime() - countdownNow);
    const minutes = Math.floor(remainingMs / 60000);
    const seconds = Math.floor((remainingMs % 60000) / 1000);

    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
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
                    return;
                  }

                  void loadDeletedComments(adminUsername, deletedCommentStatusFilter);
                }}
                disabled={
                  activeTab === "organizations"
                    ? orgsLoading
                    : deletedCommentsLoading
                }
              >
                <RefreshCw
                  className={`w-4 h-4 mr-1 ${
                    (activeTab === "organizations"
                      ? orgsLoading
                      : deletedCommentsLoading)
                      ? "animate-spin"
                      : ""
                  }`}
                />
                Refresh
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsAdmin(false);
                  setOrganizations([]);
                  setDeletedComments([]);
                  localStorage.removeItem("adminUsername");
                }}
              >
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
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        <div className="mb-6">
          <div className="inline-flex gap-1 bg-muted p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab("organizations")}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors flex items-center gap-2 ${
                activeTab === "organizations"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Building2 className="w-4 h-4" />
              Organizations
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("users")}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors flex items-center gap-2 ${
                activeTab === "users"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Users className="w-4 h-4" />
              Users
            </button>
          </div>
        </div>

        {activeTab === "organizations" ? (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-muted-foreground" />
                <h2 className="text-lg font-semibold">Organizations</h2>
                <span className="text-sm text-muted-foreground">
                  ({filteredOrganizations.length})
                </span>
              </div>
              <div className="flex gap-1 bg-muted p-1 rounded-lg">
                {(["all", "pending", "approved", "banned"] as OrgFilter[]).map(
                  (filter) => (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setOrgFilter(filter)}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                        orgFilter === filter
                          ? "bg-background text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {filter.charAt(0).toUpperCase() + filter.slice(1)}
                    </button>
                  )
                )}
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
                <p className="text-sm text-muted-foreground">
                  No {orgFilter !== "all" ? orgFilter : ""} organizations found.
                </p>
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
                        <tr
                          key={org.id}
                          className="border-b last:border-0 hover:bg-muted/30 transition-colors"
                        >
                          <td className="py-3 px-4">
                            <div
                              className="cursor-pointer"
                              onClick={() => handleViewOrg(org)}
                            >
                              <p className="font-medium hover:text-primary hover:underline">
                                {org.name}
                              </p>
                              {org.description && (
                                <p className="text-xs text-muted-foreground line-clamp-1">
                                  {org.description}
                                </p>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <p className="text-sm">
                              {org.user?.firstName} {org.user?.lastName}
                            </p>
                            {org.user?.username && (
                              <p className="text-xs text-muted-foreground">
                                @{org.user.username}
                              </p>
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
                                    onClick={() =>
                                      handleReview(org.id, org.name, "APPROVED")
                                    }
                                    disabled={actionLoading === org.id}
                                  >
                                    <CheckCircle className="w-3.5 h-3.5 mr-1" />
                                    Approve
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="text-orange-600 hover:text-orange-700 hover:bg-orange-50 dark:hover:bg-orange-950/20"
                                    onClick={() =>
                                      handleReview(org.id, org.name, "REJECTED")
                                    }
                                    disabled={actionLoading === org.id}
                                  >
                                    <XCircle className="w-3.5 h-3.5 mr-1" />
                                    Reject
                                  </Button>
                                </>
                              )}
                              {org.approvalStatus === "APPROVED" &&
                                !org.user?.isBanned && (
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
                              {org.approvalStatus === "REJECTED" &&
                                !org.user?.isBanned && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-950/20"
                                    onClick={() =>
                                      handleReview(org.id, org.name, "APPROVED")
                                    }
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
        ) : (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4 gap-4">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-muted-foreground" />
                <h2 className="text-lg font-semibold">Deleted Comments Review</h2>
                <span className="text-sm text-muted-foreground">
                  ({deletedComments.length})
                </span>
              </div>
              <div className="flex gap-1 bg-muted p-1 rounded-lg">
                {(
                  [
                    "PENDING",
                    "APPROVED",
                    "REVERTED",
                    "AUTO_APPROVED",
                    "ALL",
                  ] as DeletedCommentStatusFilter[]
                ).map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setDeletedCommentStatusFilter(filter)}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                      deletedCommentStatusFilter === filter
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {filter === "ALL" ? "All" : filter.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>

            {deletedCommentsLoading ? (
              <div className="bg-card border rounded-lg p-12 text-center">
                <RefreshCw className="w-8 h-8 animate-spin text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Loading deleted comments...</p>
              </div>
            ) : deletedComments.length === 0 ? (
              <div className="bg-card border rounded-lg p-12 text-center">
                <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-1">No Deleted Comments</h3>
                <p className="text-sm text-muted-foreground">
                  There are no deleted comments for this filter.
                </p>
              </div>
            ) : (
              <div className="bg-card border rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left py-3 px-4 font-medium">User</th>
                        <th className="text-left py-3 px-4 font-medium">Event</th>
                        <th className="text-left py-3 px-4 font-medium">Comment</th>
                        <th className="text-left py-3 px-4 font-medium">Reason</th>
                        <th className="text-left py-3 px-4 font-medium">Review Window</th>
                        <th className="text-left py-3 px-4 font-medium">Status</th>
                        <th className="text-right py-3 px-4 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {deletedComments.map((entry) => (
                        <tr
                          key={entry.commentId}
                          className="border-b last:border-0 hover:bg-muted/30 transition-colors"
                        >
                          <td className="py-3 px-4 align-top">
                            <p className="font-medium">
                              {entry.user.firstName} {entry.user.lastName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              @{entry.user.username || "unknown"}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {entry.user.email}
                            </p>
                          </td>
                          <td className="py-3 px-4 align-top">
                            <p className="font-medium">{entry.comment.event.title}</p>
                            <p className="text-xs text-muted-foreground">
                              Deleted {new Date(entry.deletedAt).toLocaleString()}
                            </p>
                          </td>
                          <td className="py-3 px-4 align-top">
                            <p className="text-sm line-clamp-3 max-w-xs">
                              {entry.originalContent || "(original content unavailable)"}
                            </p>
                          </td>
                          <td className="py-3 px-4 align-top">
                            <p className="text-sm max-w-xs line-clamp-3">
                              {entry.moderationReason || "No moderation reason provided"}
                            </p>
                          </td>
                          <td className="py-3 px-4 align-top">
                            {entry.reviewStatus === "PENDING" ? (
                              <>
                                <p className="text-sm font-medium">
                                  {formatTimeRemaining(entry.reviewDeadlineAt)}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  Auto-applies at{" "}
                                  {entry.reviewDeadlineAt
                                    ? new Date(entry.reviewDeadlineAt).toLocaleString()
                                    : "n/a"}
                                </p>
                              </>
                            ) : (
                              <p className="text-xs text-muted-foreground">
                                Reviewed{" "}
                                {entry.reviewedAt
                                  ? new Date(entry.reviewedAt).toLocaleString()
                                  : "n/a"}
                              </p>
                            )}
                          </td>
                          <td className="py-3 px-4 align-top">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                                entry.reviewStatus === "PENDING"
                                  ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                                  : entry.reviewStatus === "REVERTED"
                                    ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                                    : "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                              }`}
                            >
                              {entry.reviewStatus.replace("_", " ")}
                            </span>
                          </td>
                          <td className="py-3 px-4 align-top">
                            <div className="flex items-center justify-end gap-2">
                              {entry.reviewStatus === "PENDING" ? (
                                <>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-950/20"
                                    onClick={() =>
                                      handleReviewDeletedComment(
                                        entry.commentId,
                                        "APPROVE"
                                      )
                                    }
                                    disabled={
                                      deletedCommentActionLoadingId === entry.commentId
                                    }
                                  >
                                    {deletedCommentActionLoadingId === entry.commentId ? (
                                      <RefreshCw className="w-3.5 h-3.5 mr-1 animate-spin" />
                                    ) : (
                                      <CheckCircle className="w-3.5 h-3.5 mr-1" />
                                    )}
                                    Approve
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="text-orange-600 hover:text-orange-700 hover:bg-orange-50 dark:hover:bg-orange-950/20"
                                    onClick={() =>
                                      handleReviewDeletedComment(entry.commentId, "REVERT")
                                    }
                                    disabled={
                                      deletedCommentActionLoadingId === entry.commentId
                                    }
                                  >
                                    <XCircle className="w-3.5 h-3.5 mr-1" />
                                    Revert
                                  </Button>
                                </>
                              ) : (
                                <span className="text-xs text-muted-foreground">
                                  No pending actions
                                </span>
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
        )}
      </div>
    </div>
  );
}
