"use client";

// Admin panel - deprecated
//
// The standalone admin dashboard has been removed. Admin affordances are
// now available inline on the main site for SUPER_ADMIN users.

import { useEffect, useState } from "react";
import { useProgressRouter } from "@/hooks/useProgressRouter";
import { toast } from "sonner";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { adminApi, API_URL, setTokens } from "@/lib/api";
import { logError } from "@/lib/logger";
import { useAuth } from "@/contexts/AuthContext";
import { AdminLoginForm } from "./AdminLoginForm";

// localStorage key used to keep the admin "logged in" across reloads. We only
// store the username; verification is re-done against the backend on mount.
const ADMIN_STORAGE_KEY = "adminUsername";

export function PageContent() {
  const router = useProgressRouter();
  const { user, loading: authLoading, refreshUser } = useAuth();

  // If the visitor is already signed in as a SUPER_ADMIN (regular JWT
  // session), send them straight into the normal app. The admin-only
  // dashboard is no longer the destination for admins — they get admin
  // affordances inline on the regular pages.
  useEffect(() => {
    if (authLoading) return;
    if (user?.role === "SUPER_ADMIN") {
      localStorage.removeItem(ADMIN_STORAGE_KEY);
      router.replace("/events");
    }
  }, [authLoading, user, router]);

  // --- Auth / session state ------------------------------------------------
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [apiReachable, setApiReachable] = useState<boolean | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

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
          setIsAdmin(true);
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
  }, []);

  const handleAdminLogin = async (username: string, password: string) => {
    if (!username || !password) {
      toast.error("Please enter username and password");
      return;
    }
    setLoading(true);
    try {
      const response = await adminApi.login(username, password);
      if (!response.success) throw new Error("Invalid admin credentials");
      const resolved = response.username;
      toast.success(`Welcome, ${resolved}!`);

      if (response.accessToken && response.refreshToken) {
        setTokens(response.accessToken, response.refreshToken);
        await refreshUser();
        router.push("/events");
        return;
      }

      setIsAdmin(true);
      localStorage.setItem(ADMIN_STORAGE_KEY, resolved);
    } catch (error) {
      logError("Admin login failed:", error);
      toast.error(error instanceof Error ? error.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };


  // Admin panel deprecated — once the admin session is restored, bounce
  // back to /events (admin affordances live inline on the main site).
  useEffect(() => {
    if (isAdmin) router.push("/events");
  }, [isAdmin, router]);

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

  return <FullscreenSpinner />;
}

// Shown during initial session restore and during login.
function FullscreenSpinner() {
  return (
    <div className="min-h-screen bg-[var(--color-bg)] relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-bg)] via-[var(--color-bg-soft)] to-[var(--color-surface-soft)]" />
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[var(--color-accent)]/10 rounded-full blur-[120px]" />
      <div className="relative z-10 flex items-center justify-center min-h-screen">
        <iconRegistry.refresh className="w-8 h-8 animate-spin text-[var(--color-accent)]" />
      </div>
    </div>
  );
}
