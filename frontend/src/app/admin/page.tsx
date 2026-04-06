"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Shield, Building2, RefreshCw, LogIn } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

export default function AdminPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminUsername, setAdminUsername] = useState<string>("");
  const [availableAdmins, setAvailableAdmins] = useState<string[]>([]);
  const [apiReachable, setApiReachable] = useState<boolean | null>(null);
  
  // Login form state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    let isCancelled = false;

    const loadAdmins = async () => {
      try {
        const response = await fetch(`${API_URL}/admin/list`);
        console.log("Admin list response:", response);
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
    return () => {
      isCancelled = true;
    };
  }, []);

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
          toast.success(`Welcome, ${data.username}!`);
          await loadOrganizations();
          return;
        } catch (error) {
          const normalizedError =
            error instanceof Error ? error : new Error("Login failed");
          lastError = normalizedError;

          // Retry only for network-level failures. If server replied with an auth error,
          // stop immediately so the user sees the real credential issue.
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

  const loadOrganizations = async () => {
    // Organizations are managed through the backend in future iterations
    toast.info("Admin panel loaded");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <RefreshCw className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Show login form if not authenticated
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
              <Button variant="outline" onClick={() => setIsAdmin(false)}>
                Logout
              </Button>
              <Button variant="outline" onClick={() => router.push("/")}>
                Back to Home
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="bg-card border rounded-lg p-12 text-center">
          <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-1">Admin Dashboard</h3>
          <p className="text-sm text-muted-foreground">
            You are logged in as admin. Use the backend API to manage users and events.
          </p>
        </div>
      </div>
    </div>
  );
}
