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
} from "lucide-react";
import { adminApi, type AdminOrganization, type BackendUser, type BackendEvent, type BackendComment } from "@/lib/api";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

type Tab = "overview" | "users" | "organizations";
type View = "list" | "org-detail" | "user-detail";

type OrgFilter = "all" | "pending" | "approved" | "banned";

export default function AdminPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminUsername, setAdminUsername] = useState<string>("");
  const [availableAdmins, setAvailableAdmins] = useState<string[]>([]);
  const [apiReachable, setApiReachable] = useState<boolean | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [orgFilter, setOrgFilter] = useState<OrgFilter>("all");
  const [selectedOrg, setSelectedOrg] = useState<AdminOrganization | null>(null);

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
              <Button variant="outline" size="sm" onClick={() => loadOrganizations(adminUsername)} disabled={orgsLoading}>
                <RefreshCw className={`w-4 h-4 mr-1 ${orgsLoading ? "animate-spin" : ""}`} />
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
        {/* Organizations Section */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-muted-foreground" />
              <h2 className="text-lg font-semibold">Organizations</h2>
              <span className="text-sm text-muted-foreground">({filteredOrganizations.length})</span>
            </div>
            {/* Filter Tabs */}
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
                          <div>
                            <p className="font-medium">{org.name}</p>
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
      </div>
    </div>
  );
}
