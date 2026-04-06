"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar, Footer } from "@/components/landing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { usersApi } from "@/lib/api";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Save, UserRound } from "lucide-react";

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading, refreshUser } = useAuth();

  const [profileLoading, setProfileLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.push("/login");
      return;
    }

    let cancelled = false;

    const loadProfile = async () => {
      setProfileLoading(true);
      try {
        const me = await usersApi.me();
        if (cancelled) return;

        setFirstName(me.firstName ?? "");
        setLastName(me.lastName ?? "");
        setUsername(me.username ?? "");
        setAvatarUrl(me.avatarUrl ?? "");
        setEmail(me.email ?? "");
      } catch (err: unknown) {
        if (!cancelled) {
          toast.error(err instanceof Error ? err.message : "Failed to load profile");
        }
      } finally {
        if (!cancelled) {
          setProfileLoading(false);
        }
      }
    };

    void loadProfile();

    return () => {
      cancelled = true;
    };
  }, [loading, user, router]);

  const handleSave = async () => {
    if (!user) return;

    const payload = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      username: username.trim() || undefined,
      avatarUrl: avatarUrl.trim() || undefined,
    };

    if (!payload.firstName || !payload.lastName) {
      toast.error("First and last name are required");
      return;
    }

    setSaving(true);
    try {
      await usersApi.updateProfile(payload);
      await refreshUser();
      toast.success("Profile updated");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading || profileLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <main className="flex-1 pt-24 flex items-center justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24 pb-16 px-4">
        <div className="container mx-auto max-w-2xl">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4" /> Back
          </Button>

          <section className="mt-4 rounded-xl border border-border bg-card p-6">
            <h1 className="text-xl font-semibold flex items-center gap-2">
              <UserRound className="w-5 h-5" /> My Profile
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage your public account details.
            </p>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-sm font-medium">Email</label>
                <Input value={email} disabled className="mt-1" />
              </div>

              <div>
                <label className="text-sm font-medium">First Name</label>
                <Input
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  className="mt-1"
                  maxLength={100}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Last Name</label>
                <Input
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  className="mt-1"
                  maxLength={100}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Username</label>
                <Input
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  className="mt-1"
                  maxLength={30}
                  placeholder="Optional"
                />
              </div>

              <div>
                <label className="text-sm font-medium">Avatar URL</label>
                <Input
                  value={avatarUrl}
                  onChange={(event) => setAvatarUrl(event.target.value)}
                  className="mt-1"
                  placeholder="https://..."
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <Button onClick={() => void handleSave()} disabled={saving}>
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Save Changes
              </Button>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
