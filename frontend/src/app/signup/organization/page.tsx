"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { authApi, setTokens } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Navbar } from "@/components/landing";
import { Users } from "lucide-react";
import Link from "next/link";

export default function SignupOrganizationPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [orgName, setOrgName] = useState("");
  const [description, setDescription] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName.trim() || !username.trim() || !email.trim() || !password.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (username.trim().length < 3) {
      toast.error("Username must be at least 3 characters");
      return;
    }
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setLoading(true);
    try {
      const data = await authApi.register({
        email: email.trim(),
        password,
        firstName: orgName.trim(),
        lastName: "(Organization)",
        username: username.trim(),
        isOrganizer: true,
        organizationName: orgName.trim(),
        organizationDescription: description.trim() || undefined,
      });

      setTokens(data.accessToken, data.refreshToken);
      await refreshUser();
      
      toast.success("Organization registered! Awaiting admin approval.");
      router.push("/dashboard/org");
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Something went wrong";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0F1C]">
      <Navbar />
      <div className="min-h-screen flex items-center justify-center pt-16 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#FF6B35]/20 to-[#FFD700]/20 flex items-center justify-center mx-auto mb-4">
              <Users className="w-7 h-7 text-[#FF6B35]" />
            </div>
            <h1 className="text-2xl font-bold text-white">Sign up as Organization</h1>
            <p className="text-white/60 text-sm mt-1">Create and manage events on Eventix</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 bg-white/5 backdrop-blur-sm p-6 rounded-xl border border-white/10">
            <div className="space-y-2">
              <Label htmlFor="orgName" className="text-white/80">Organization Name *</Label>
              <Input id="orgName" placeholder="Chess Club" value={orgName} onChange={(e) => setOrgName(e.target.value)} maxLength={100} className="bg-white/5 border-white/10 text-white placeholder:text-white/30" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="username" className="text-white/80">Username *</Label>
              <Input id="username" placeholder="chess_club" value={username} onChange={(e) => setUsername(e.target.value)} maxLength={30} className="bg-white/5 border-white/10 text-white placeholder:text-white/30" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description" className="text-white/80">Description</Label>
              <Textarea id="description" placeholder="Tell people what your organization is about..." value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} rows={3} className="bg-white/5 border-white/10 text-white placeholder:text-white/30" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-white/80">Email *</Label>
              <Input id="email" type="email" placeholder="club@example.com" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} className="bg-white/5 border-white/10 text-white placeholder:text-white/30" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-white/80">Password *</Label>
              <Input id="password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="bg-white/5 border-white/10 text-white placeholder:text-white/30" />
            </div>
            <Button type="submit" className="w-full bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full" disabled={loading}>
              {loading ? "Registering..." : "Register Organization"}
            </Button>
          </form>

          <p className="text-center text-sm text-white/60 mt-6">
            Just a user?{" "}
            <Link href="/signup/user" className="text-[#FFD700] font-medium hover:underline">Sign up as User</Link>
            {" · "}
            <Link href="/login" className="text-[#FFD700] font-medium hover:underline">Log in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
