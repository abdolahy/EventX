"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { RefreshCw, Shield, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  adminApi,
  commentsApi,
  API_URL,
  type AdminDeletedComment,
  type AdminFlaggedComment,
  type AdminModerationReport,
  type AdminModerationUser,
  type AdminOrganization,
  type BackendComment,
  type BackendEvent,
} from "@/lib/api";
import { AdminHeader } from "./_components/AdminHeader";
import { AdminLoginForm } from "./_components/AdminLoginForm";
import { EventDetailView } from "./_components/EventDetailView";
import { ModerationPanel } from "./_components/ModerationPanel";
import { OrgDetailView } from "./_components/OrgDetailView";
import { OrgListView } from "./_components/OrgListView";
import { UserProfileView } from "./_components/UserProfileView";
import { WarnDialog } from "./_components/WarnDialog";
import type {
  EventWithCounts,
  OrgFilter,
  Tab,
  UserActivity,
  ViewMode,
} from "./_types";

const ADMIN_STORAGE_KEY = "adminUsername";

function userLabel(user: AdminModerationUser): string {
  return user.username || `${user.firstName} ${user.lastName}`;
}

export default function AdminPage() {
  const router = useRouter();

  // Auth / session
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminUsername, setAdminUsername] = useState("");
  const [apiReachable, setApiReachable] = useState<boolean | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  // Navigation
  const [activeTab, setActiveTab] = useState<Tab>("organizations");
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [orgFilter, setOrgFilter] = useState<OrgFilter>("all");

  // Organizations
  const [organizations, setOrganizations] = useState<AdminOrganization[]>([]);
  const [orgsLoading, setOrgsLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Drill-down
  const [selectedOrg, setSelectedOrg] = useState<AdminOrganization | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<BackendEvent | null>(null);
  const [orgEvents, setOrgEvents] = useState<BackendEvent[]>([]);
  const [eventComments, setEventComments] = useState<BackendComment[]>([]);
  const [orgDetailLoading, setOrgDetailLoading] = useState(false);
  const [eventDetailLoading, setEventDetailLoading] = useState(false);

  // Moderation
  const [moderationLoading, setModerationLoading] = useState(false);
  const [moderationUsers, setModerationUsers] = useState<AdminModerationUser[]>([]);
  const [deletedComments, setDeletedComments] = useState<AdminDeletedComment[]>([]);
  const [flaggedComments, setFlaggedComments] = useState<AdminFlaggedComment[]>([]);
  const [reports, setReports] = useState<AdminModerationReport[]>([]);
  const [userActionLoading, setUserActionLoading] = useState<string | null>(null);
  const [commentActionLoading, setCommentActionLoading] = useState<string | null>(null);

  // User profile
  const [selectedUser, setSelectedUser] = useState<UserActivity | null>(null);

  // Warn dialog
  const [warnDialogOpen, setWarnDialogOpen] = useState(false);
  const [warnReason, setWarnReason] = useState("");
  const [warnTargetUserId, setWarnTargetUserId] = useState<string | null>(null);
  const [warnTargetLabel, setWarnTargetLabel] = useState("");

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
      const [users, deletedResponse, flaggedResponse, reportsResponse] =
        await Promise.all([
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
    let cancelled = false;

    const checkApi = async () => {
      try {
        const response = await fetch(`${API_URL}/admin/verify`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: "" }),
        });
        if (!cancelled) setApiReachable(response.status !== 0);
      } catch {
        if (!cancelled) setApiReachable(false);
      }
    };

    const restoreSession = async () => {
      const storedAdmin = localStorage.getItem(ADMIN_STORAGE_KEY);
      if (!storedAdmin) {
        if (!cancelled) setCheckingSession(false);
        return;
      }
      try {
        const verifyResponse = await fetch(`${API_URL}/admin/verify`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: storedAdmin }),
        });
        const verifyData = await verifyResponse.json().catch(() => ({}));
        if (cancelled) return;
        if (verifyResponse.ok && verifyData?.isAdmin) {
          setAdminUsername(storedAdmin);
          setIsAdmin(true);
          await loadOrganizations(storedAdmin);
        } else {
          localStorage.removeItem(ADMIN_STORAGE_KEY);
        }
      } catch {
        if (!cancelled) localStorage.removeItem(ADMIN_STORAGE_KEY);
      } finally {
        if (!cancelled) setCheckingSession(false);
      }
    };

    void checkApi();
    void restoreSession();

    return () => {
      cancelled = true;
    };
  }, [loadOrganizations]);

  const handleAdminLogin = async (username: string, password: string) => {
    if (!username || !password) {
      toast.error("Please enter username and password");
      return;
    }
    setLoading(true);
    try {
      const { success, username: resolved } = await adminApi.login(username, password);
      if (!success) throw new Error("Invalid admin credentials");
      setAdminUsername(resolved);
      setIsAdmin(true);
      localStorage.setItem(ADMIN_STORAGE_KEY, resolved);
      toast.success(`Welcome, ${resolved}!`);
      await loadOrganizations(resolved);
    } catch (error) {
      console.error("Admin login failed:", error);
      toast.error(error instanceof Error ? error.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setIsAdmin(false);
    setAdminUsername("");
    setOrganizations([]);
    setViewMode("list");
    localStorage.removeItem(ADMIN_STORAGE_KEY);
  };

  const handleRefresh = () => {
    if (activeTab === "organizations") {
      void loadOrganizations(adminUsername);
    } else {
      void loadModerationData(adminUsername);
    }
  };

  // Organization actions
  const handleReview = async (
    orgId: string,
    orgName: string,
    status: "APPROVED" | "REJECTED",
  ) => {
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

  const handleBanOrg = async (orgId: string, orgName: string) => {
    if (!confirm(`Ban "${orgName}"? This will also ban the user account.`)) return;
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

  const handleUnbanOrg = async (orgId: string, orgName: string) => {
    if (!confirm(`Unban "${orgName}"? This will restore the user account.`)) return;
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

  // Drill-down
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

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm("Are you sure you want to delete this comment?")) return;
    try {
      await adminApi.deleteComment(commentId, adminUsername);
      toast.success("Comment deleted");
      if (selectedEvent) {
        const response = await commentsApi.listByEvent(selectedEvent.id, 1, 50);
        setEventComments(response.data || []);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete comment");
    }
  };

  const handleBackToList = () => {
    setViewMode("list");
    setSelectedOrg(null);
    setSelectedEvent(null);
    setOrgEvents([]);
    setEventComments([]);
  };

  const handleBackToOrg = () => {
    setViewMode("org-detail");
    setSelectedEvent(null);
    setEventComments([]);
  };

  // Moderation actions
  const handleBanUser = async (user: AdminModerationUser) => {
    const label = userLabel(user);
    if (!confirm(`Ban user "${label}"?`)) return;
    setUserActionLoading(user.id);
    try {
      await adminApi.banUser(user.id, adminUsername);
      toast.success(`User "${label}" has been banned`);
      await loadModerationData(adminUsername);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to ban user");
    } finally {
      setUserActionLoading(null);
    }
  };

  const handleUnbanUser = async (user: AdminModerationUser) => {
    const label = userLabel(user);
    if (!confirm(`Unban user "${label}"?`)) return;
    setUserActionLoading(user.id);
    try {
      await adminApi.unbanUser(user.id, adminUsername);
      toast.success(`User "${label}" has been unbanned`);
      await loadModerationData(adminUsername);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to unban user");
    } finally {
      setUserActionLoading(null);
    }
  };

  const handleRevertUserById = async (
    userId: string,
    label: string,
    resetHistory = false,
  ) => {
    const confirmMessage = resetHistory
      ? `Revert actions and reset moderation history for "${label}"?`
      : `Revert active moderation actions for "${label}"?`;
    if (!confirm(confirmMessage)) return;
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

  const handleRevertUser = (user: AdminModerationUser, resetHistory: boolean) =>
    handleRevertUserById(user.id, userLabel(user), resetHistory);

  const handleViewUserProfile = async (userId: string) => {
    try {
      const data = await adminApi.getUserActivity(userId, adminUsername);
      setSelectedUser(data);
      setViewMode("user-profile");
    } catch (error) {
      console.error("Failed to load user profile:", error);
      toast.error("Failed to load user profile");
    }
  };

  const handleRestoreDeletedComment = async (commentId: string) => {
    if (!confirm("Restore this comment?")) return;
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

  const handleUpdateReportStatus = async (
    reportId: string,
    status: "OPEN" | "REVIEWED" | "RESOLVED",
  ) => {
    try {
      await adminApi.updateReportStatus(reportId, status, adminUsername);
      toast.success(`Report status updated to ${status}`);
      await loadModerationData(adminUsername);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update report status");
    }
  };

  // Warn dialog flow
  const openWarnDialog = (user: AdminModerationUser) => {
    setWarnTargetUserId(user.id);
    setWarnTargetLabel(userLabel(user));
    setWarnReason("");
    setWarnDialogOpen(true);
  };

  const openWarnDialogForSelectedUser = () => {
    if (!selectedUser) return;
    setWarnTargetUserId(selectedUser.user.id);
    setWarnTargetLabel(userLabel(selectedUser.user));
    setWarnReason("");
    setWarnDialogOpen(true);
  };

  const closeWarnDialog = () => {
    setWarnDialogOpen(false);
    setWarnReason("");
    setWarnTargetUserId(null);
    setWarnTargetLabel("");
  };

  const submitWarn = async () => {
    if (!warnTargetUserId) return;
    setUserActionLoading(warnTargetUserId);
    try {
      await adminApi.warnUser(
        warnTargetUserId,
        warnReason || "Violation of community guidelines",
        adminUsername,
      );
      toast.success("Warning issued to user");
      closeWarnDialog();
      await loadModerationData(adminUsername);
      if (selectedUser?.user.id === warnTargetUserId) {
        await handleViewUserProfile(warnTargetUserId);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to warn user");
    } finally {
      setUserActionLoading(null);
    }
  };

  // Derived
  const filteredOrganizations = organizations.filter((org) => {
    if (orgFilter === "all") return true;
    if (orgFilter === "banned") return Boolean(org.user?.isBanned);
    if (orgFilter === "pending") return org.approvalStatus === "PENDING";
    if (orgFilter === "approved") {
      return org.approvalStatus === "APPROVED" && !org.user?.isBanned;
    }
    return true;
  });

  const messageReports = reports.filter((r) => r.targetType === "MESSAGE");

  // Render branches
  if (loading || checkingSession) {
    return <FullscreenSpinner />;
  }

  if (!isAdmin) {
    return (
      <AdminLoginForm
        loading={loading}
        apiReachable={apiReachable}
        apiUrl={API_URL}
        onSubmit={handleAdminLogin}
        onBackHome={() => router.push("/")}
      />
    );
  }

  if (viewMode === "org-detail" && selectedOrg) {
    return (
      <OrgDetailView
        org={selectedOrg}
        events={orgEvents as EventWithCounts[]}
        loading={orgDetailLoading}
        onBack={handleBackToList}
        onRefresh={() => loadOrganizations(adminUsername)}
        onLogout={handleLogout}
        onViewEvent={handleViewEvent}
      />
    );
  }

  if (viewMode === "event-detail" && selectedEvent) {
    return (
      <EventDetailView
        event={selectedEvent}
        comments={eventComments}
        loading={eventDetailLoading}
        onBack={selectedOrg ? handleBackToOrg : handleBackToList}
        onRefresh={() => handleViewEvent(selectedEvent)}
        onLogout={handleLogout}
        onDeleteComment={handleDeleteComment}
      />
    );
  }

  const refreshing = activeTab === "organizations" ? orgsLoading : moderationLoading;

  return (
    <div className="min-h-screen bg-[#0A0F1C] relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A0F1C] via-[#0d1220] to-[#1a0f2e]" />
      <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-[#FFD700]/5 rounded-full blur-[120px]" />

      <AdminHeader
        adminUsername={adminUsername}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        onLogout={handleLogout}
        onBackHome={() => router.push("/")}
      />

      <div className="relative z-10 container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-8 flex gap-3">
          <TabButton
            active={activeTab === "organizations"}
            onClick={() => {
              setActiveTab("organizations");
              void loadOrganizations(adminUsername);
            }}
            icon={<Building2 className="w-4 h-4 mr-2" />}
            label="Organizations"
          />
          <TabButton
            active={activeTab === "moderation"}
            onClick={() => {
              setActiveTab("moderation");
              void loadModerationData(adminUsername);
            }}
            icon={<Shield className="w-4 h-4 mr-2" />}
            label="Moderation"
          />
        </div>

        {activeTab === "organizations" ? (
          <OrgListView
            organizations={filteredOrganizations}
            loading={orgsLoading}
            filter={orgFilter}
            actionLoading={actionLoading}
            onFilterChange={setOrgFilter}
            onViewOrg={handleViewOrg}
            onReview={handleReview}
            onBan={handleBanOrg}
            onUnban={handleUnbanOrg}
          />
        ) : moderationLoading ? (
          <div className="glass-card rounded-3xl border border-white/10 p-12 text-center">
            <RefreshCw className="w-10 h-10 animate-spin text-[#FFD700] mx-auto mb-4" />
            <p className="text-white/60">Loading moderation data...</p>
          </div>
        ) : viewMode === "user-profile" && selectedUser ? (
          <UserProfileView
            userActivity={selectedUser}
            actionLoading={userActionLoading}
            onBack={() => setViewMode("list")}
            onWarn={openWarnDialogForSelectedUser}
            onBan={() => handleBanUser(selectedUser.user)}
            onUnban={() => handleUnbanUser(selectedUser.user)}
          />
        ) : (
          <ModerationPanel
            users={moderationUsers}
            flaggedComments={flaggedComments}
            reports={reports}
            deletedComments={deletedComments}
            messageReports={messageReports}
            userActionLoading={userActionLoading}
            commentActionLoading={commentActionLoading}
            onViewUser={(userId) => void handleViewUserProfile(userId)}
            onWarnUser={openWarnDialog}
            onBanUser={(user) => void handleBanUser(user)}
            onUnbanUser={(user) => void handleUnbanUser(user)}
            onRevertUser={(user, reset) => void handleRevertUser(user, reset)}
            onRevertUserById={(id, label) => void handleRevertUserById(id, label)}
            onRestoreComment={(id) => void handleRestoreDeletedComment(id)}
            onUpdateReportStatus={(id, status) =>
              void handleUpdateReportStatus(id, status)
            }
          />
        )}
      </div>

      <WarnDialog
        open={warnDialogOpen}
        targetLabel={warnTargetLabel}
        reason={warnReason}
        loading={
          warnTargetUserId !== null && userActionLoading === warnTargetUserId
        }
        onReasonChange={setWarnReason}
        onCancel={closeWarnDialog}
        onSubmit={() => void submitWarn()}
      />
    </div>
  );
}

function FullscreenSpinner() {
  return (
    <div className="min-h-screen bg-[#0A0F1C] relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A0F1C] via-[#0d1220] to-[#1a0f2e]" />
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[#FFD700]/10 rounded-full blur-[120px]" />
      <div className="relative z-10 flex items-center justify-center min-h-screen">
        <RefreshCw className="w-8 h-8 animate-spin text-[#FFD700]" />
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Button
      size="sm"
      variant={active ? "default" : "outline"}
      onClick={onClick}
      className={
        active
          ? "bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full"
          : "border-white/20 text-white hover:bg-white/10 rounded-full"
      }
    >
      {icon}
      {label}
    </Button>
  );
}
