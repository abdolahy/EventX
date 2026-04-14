"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar, Footer } from "@/components/landing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { usersApi } from "@/lib/api";
import { toast } from "sonner";
import { 
  ArrowLeft, Loader2, Save, UserRound, Mail, AtSign, 
  Sparkles, Shield, Calendar, ChevronRight
} from "lucide-react";
import { motion } from "framer-motion";

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading, refreshUser } = useAuth();

  const [profileLoading, setProfileLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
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
      <div className="min-h-screen bg-[#0A0F1C] flex flex-col">
        <Navbar />
        <main className="flex-1 pt-32 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 text-[#FFD700] animate-spin" />
            <p className="text-white/60">Loading profile...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0F1C] flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-24 pb-16 px-4">
        <div className="container mx-auto max-w-3xl">
          {/* Hero Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => router.back()}
              className="mb-6 border-white/20 text-white hover:bg-white/10 rounded-full px-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>

            <div className="flex items-start gap-4">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[#FFD700] to-[#FF6B35] flex items-center justify-center shadow-lg shadow-[#FFD700]/20">
                <UserRound className="h-8 w-8 text-[#0A0F1C]" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">My Profile</h1>
                <p className="text-white/60 mt-1">Manage your account details and public information</p>
              </div>
            </div>
          </motion.div>

          {/* Profile Form */}
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-3xl glass-card border border-white/10 p-8"
          >
            {/* Section Header */}
            <div className="flex items-center gap-2 text-[#FFD700] mb-6">
              <Sparkles className="w-5 h-5" />
              <span className="text-sm font-semibold uppercase tracking-wide">Personal Information</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Email */}
              <div className="sm:col-span-2">
                <label className="text-sm font-medium text-white/80 flex items-center gap-2 mb-2">
                  <Mail className="w-4 h-4 text-[#FFD700]" />
                  Email Address
                </label>
                <Input 
                  value={email} 
                  disabled 
                  className="bg-white/5 border-white/10 text-white/50 rounded-xl h-12" 
                />
                <p className="text-xs text-white/40 mt-1">Email cannot be changed</p>
              </div>

              {/* First Name */}
              <div>
                <label className="text-sm font-medium text-white/80 mb-2 block">
                  First Name <span className="text-[#FF6B35]">*</span>
                </label>
                <Input
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12 focus:border-[#FFD700] focus:ring-[#FFD700]/20"
                  maxLength={100}
                  placeholder="Your first name"
                />
              </div>

              {/* Last Name */}
              <div>
                <label className="text-sm font-medium text-white/80 mb-2 block">
                  Last Name <span className="text-[#FF6B35]">*</span>
                </label>
                <Input
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12 focus:border-[#FFD700] focus:ring-[#FFD700]/20"
                  maxLength={100}
                  placeholder="Your last name"
                />
              </div>

              {/* Username */}
              <div className="sm:col-span-2">
                <label className="text-sm font-medium text-white/80 flex items-center gap-2 mb-2">
                  <AtSign className="w-4 h-4 text-[#FFD700]" />
                  Username <span className="text-white/40">(Optional)</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40">@</span>
                  <Input
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12 pl-10 focus:border-[#FFD700] focus:ring-[#FFD700]/20"
                    maxLength={30}
                    placeholder="username"
                  />
                </div>
                <p className="text-xs text-white/40 mt-1">This will be your public display name</p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-white/50">
                <Shield className="w-4 h-4" />
                <span>Your information is securely stored</span>
              </div>
              
              <Button 
                onClick={() => void handleSave()} 
                disabled={saving}
                className="bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full px-8 h-12 group"
              >
                {saving ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Save className="w-5 h-5 mr-2" />
                    Save Changes
                    <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </Button>
            </div>
          </motion.section>

          {/* Account Info Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-6 rounded-3xl glass-card border border-white/10 p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#FFD700]/20 to-[#FF6B35]/20 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-[#FFD700]" />
              </div>
              <div>
                <h3 className="font-semibold text-white">Account Information</h3>
                <p className="text-xs text-white/50">Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="border-[#FFD700]/50 text-[#FFD700]">
                {user?.role === "ADMIN" ? "Administrator" : user?.isOrganizer ? "Event Organizer" : "Regular User"}
              </Badge>
              {user?.isOrganizer && (
                <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                  Active Organizer
                </Badge>
              )}
            </div>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
