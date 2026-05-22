"use client";

import { useEffect, useState } from "react";
import { useProgressRouter } from "@/hooks/useProgressRouter";
import { toast } from "sonner";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { adminApi, setTokens } from "@/lib/api";
import { logError } from "@/lib/logger";
import { useAuth } from "@/contexts/AuthContext";
import { AdminLoginForm } from "./AdminLoginForm";

export function PageContent() {
  const router = useProgressRouter();
  const { user, loading: authLoading, refreshUser } = useAuth();

  useEffect(() => {
    if (authLoading) return;
    if (user?.role === "SUPER_ADMIN") {
      router.replace("/events");
    }
  }, [authLoading, user, router]);

  const [loading, setLoading] = useState(false);
  const [apiReachable, setApiReachable] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/v1/events")
      .then((r) => setApiReachable(r.status !== 0))
      .catch(() => setApiReachable(false));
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
      toast.success(`Welcome, ${response.username}!`);
      if (response.accessToken && response.refreshToken) {
        setTokens(response.accessToken, response.refreshToken);
        await refreshUser();
      }
      router.push("/events");
    } catch (error) {
      logError("Admin login failed:", error);
      toast.error(error instanceof Error ? error.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center">
        <iconRegistry.refresh className="w-8 h-8 animate-spin text-[var(--color-accent)]" />
      </div>
    );
  }

  return (
    <AdminLoginForm
      loading={loading}
      apiReachable={apiReachable}
      apiUrl="/api/v1"
      onSubmit={handleAdminLogin}
      onBackHome={() => router.push("/")}
    />
  );
}
