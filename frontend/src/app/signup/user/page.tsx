"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authApi, setTokens } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Navbar } from "@/components/landing";
import { User } from "lucide-react";
import { Logo42 } from "@/components/Logo42";
import Link from "next/link";

export default function SignupUserPage() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Redirect if already logged in
  if (user) {
    router.push("/events");
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !username.trim() || !email.trim() || !password.trim()) {
      toast.error("Please fill in all fields");
      return;
    }
    if (username.trim().length < 3) {
      toast.error("Username must be at least 3 characters");
      return;
    }
    if (password.trim().length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    const nameParts = fullName.trim().split(/\s+/);
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(" ") || firstName;

    setLoading(true);
    try {
      const data = await authApi.register({
        email: email.trim(),
        password: password.trim(),
        firstName,
        lastName,
        username: username.trim(),
      });

      setTokens(data.accessToken, data.refreshToken);
      await refreshUser();
      toast.success("Account created!");

      if (!data.user.onboardingCompleted) {
        router.push("/onboarding/interests");
        return;
      }

      router.push("/events");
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
          <form onSubmit={handleSubmit} className="rounded-3xl glass-card p-8 md:p-10">
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#FFD700]/20 to-[#FF6B35]/20 flex items-center justify-center mx-auto mb-4">
                <User className="w-8 h-8 text-[#FFD700]" />
              </div>
              <h1 className="text-3xl font-bold text-white">Sign up as User</h1>
              <p className="text-white/60 text-sm mt-2">Join the Eventix community</p>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="fullName" className="text-white/80">Full Name</Label>
                <Input id="fullName" placeholder="John Doe" value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={100} className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="username" className="text-white/80">Username</Label>
                <Input id="username" placeholder="john_doe" value={username} onChange={(e) => setUsername(e.target.value)} maxLength={30} className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-white/80">Email</Label>
                <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-white/80">Password</Label>
                <Input id="password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12" />
              </div>
            </div>
            
            <Button type="submit" className="w-full bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full py-6 text-lg mt-8" disabled={loading}>
              {loading ? "Creating account..." : "Create Account"}
            </Button>
          </form>

          <div className="mt-6 relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
            </div>
          </div>

          <div className="flex justify-center">
            <Button
              type="button"
              className="w-full px-6 mt-6 bg-gradient-to-r from-[#00BABC] to-[#00A4A6] hover:opacity-90 text-white font-bold rounded-full py-6 text-lg border-2 border-white/20"
              onClick={() => {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";
                window.location.href = `${apiUrl}/auth/42`;
              }}
            >
              <Logo42 className="w-5 h-5 mr-2" />
              Sign up with 42 School
            </Button>
          </div>

          <p className="text-center text-sm text-white/60 mt-8">
            Want to register an organization?{" "}
            <Link href="/signup/organization" className="text-[#FFD700] font-medium hover:underline">Sign up as Org</Link>
            {" · "}
            <Link href="/login" className="text-[#FFD700] font-medium hover:underline">Log in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
