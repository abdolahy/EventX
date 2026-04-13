"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowRight, UserPlus, Building2, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authApi, setTokens } from "@/lib/api";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

export function RegistrationSection() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const [accountType, setAccountType] = useState<"user" | "org">("user");
  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
    orgName: "",
    description: "",
  });
  const [loading, setLoading] = useState(false);

  // Don't show registration form if user is already logged in
  if (user) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.email.trim() || !formData.password.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (accountType === "user" && !formData.fullName.trim()) {
      toast.error("Please enter your full name");
      return;
    }

    if (accountType === "org" && !formData.orgName.trim()) {
      toast.error("Please enter your organization name");
      return;
    }

    if (formData.password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setLoading(true);
    try {
      let firstName = "";
      let lastName = "";

      if (accountType === "user") {
        const nameParts = formData.fullName.trim().split(" ");
        firstName = nameParts[0] || "";
        lastName = nameParts.slice(1).join(" ") || nameParts[0];
      } else {
        firstName = formData.orgName.trim();
        lastName = "Organization";
      }

      const data = await authApi.register({
        email: formData.email.trim(),
        password: formData.password,
        firstName,
        lastName,
        username: formData.username.trim() || undefined,
        isOrganizer: accountType === "org",
        organizationName: accountType === "org" ? formData.orgName.trim() : undefined,
        organizationDescription: accountType === "org" ? formData.description.trim() || undefined : undefined,
      });

      setTokens(data.accessToken, data.refreshToken);
      await refreshUser();
      
      if (accountType === "org") {
        toast.success("Organization registered! Awaiting admin approval.");
        router.push("/dashboard/org");
      } else {
        toast.success("Account created! Pick your interests to continue.");
        router.push("/onboarding/interests");
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Something went wrong";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="register" className="py-24 relative">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
            Join <span className="gradient-text">Eventix</span>
          </h2>
          <p className="text-lg text-white/60">
            Create your account and discover amazing events worldwide
          </p>
        </div>

        {/* Account Type Selector */}
        <div className="flex gap-4 mb-8">
          <button
            type="button"
            onClick={() => setAccountType("user")}
            className={`flex-1 rounded-2xl p-6 transition-all ${
              accountType === "user"
                ? "glass-card border-2 border-[#FFD700]"
                : "bg-white/5 border border-white/10 hover:bg-white/10"
            }`}
          >
            <UserPlus className={`h-8 w-8 mx-auto mb-2 ${accountType === "user" ? "text-[#FFD700]" : "text-white/60"}`} />
            <p className={`font-semibold ${accountType === "user" ? "text-white" : "text-white/60"}`}>Attend Events</p>
            <p className={`text-xs mt-1 ${accountType === "user" ? "text-white/60" : "text-white/40"}`}>Discover & book</p>
          </button>
          <button
            type="button"
            onClick={() => setAccountType("org")}
            className={`flex-1 rounded-2xl p-6 transition-all ${
              accountType === "org"
                ? "glass-card border-2 border-[#FF6B35]"
                : "bg-white/5 border border-white/10 hover:bg-white/10"
            }`}
          >
            <Building2 className={`h-8 w-8 mx-auto mb-2 ${accountType === "org" ? "text-[#FF6B35]" : "text-white/60"}`} />
            <p className={`font-semibold ${accountType === "org" ? "text-white" : "text-white/60"}`}>Host Events</p>
            <p className={`text-xs mt-1 ${accountType === "org" ? "text-white/60" : "text-white/40"}`}>Create & manage</p>
          </button>
        </div>

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="rounded-3xl glass-card p-8 md:p-10">
          <div className="space-y-5">
            {accountType === "user" ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="fullName" className="text-white/80">Full Name</Label>
                  <Input
                    id="fullName"
                    placeholder="John Doe"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="username" className="text-white/80">Username (optional)</Label>
                  <Input
                    id="username"
                    placeholder="john_doe"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12"
                  />
                </div>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="orgName" className="text-white/80">Organization Name</Label>
                  <Input
                    id="orgName"
                    placeholder="Tech Events Inc"
                    value={formData.orgName}
                    onChange={(e) => setFormData({ ...formData, orgName: e.target.value })}
                    className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="username" className="text-white/80">Username</Label>
                  <Input
                    id="username"
                    placeholder="tech_events"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description" className="text-white/80">Description (optional)</Label>
                  <Input
                    id="description"
                    placeholder="We organize amazing tech events"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12"
                  />
                </div>
              </>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="email" className="text-white/80">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password" className="text-white/80">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12"
                required
                minLength={8}
              />
              <p className="text-xs text-white/40">Must be at least 8 characters</p>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full py-6 text-lg group mt-8"
            disabled={loading}
          >
            {loading ? "Creating account..." : "Create Account"}
            <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </Button>
        </form>

        <p className="text-center text-white/40 text-sm mt-8">
          Already have an account?{" "}
          <Link href="/login" className="text-[#FFD700] hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </section>
  );
}
