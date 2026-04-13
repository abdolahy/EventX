"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, UserPlus, Check, Sparkles } from "lucide-react";
import Link from "next/link";

export function RegistrationSection() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <section id="register" className="py-24 relative">
        <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="rounded-3xl glass-card p-12">
            <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[#FFD700] to-[#FF6B35] flex items-center justify-center mx-auto mb-6">
              <Sparkles className="h-10 w-10 text-[#0A0F1C]" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">Welcome to Eventix!</h2>
            <p className="text-white/60 mb-6">
              Your account has been created. Now let&apos;s personalize your experience!
            </p>
            <Button
              className="bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full px-8"
              asChild
            >
              <Link href="/onboarding/interests">
                Pick Your Interests
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <p className="text-sm text-white/40 mt-6">
              This helps us recommend events you&apos;ll love
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="register" className="py-24 relative">
      <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
            Join <span className="gradient-text">Eventix</span>
          </h2>
          <p className="text-lg text-white/60">
            Create your account and discover amazing events
          </p>
        </div>

        {/* Registration Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl glass-card p-8 md:p-10"
        >
          <div className="space-y-5">
            {/* Full Name */}
            <div>
              <label className="block text-sm text-white/60 mb-2">Full Name</label>
              <Input
                type="text"
                placeholder="John Doe"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12"
                required
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm text-white/60 mb-2">Email Address</label>
              <Input
                type="email"
                placeholder="john@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12"
                required
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm text-white/60 mb-2">Password</label>
              <Input
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12"
                required
                minLength={8}
              />
              <p className="text-xs text-white/40 mt-1">Must be at least 8 characters</p>
            </div>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full py-6 text-lg group mt-8"
          >
            <UserPlus className="mr-2 h-5 w-5" />
            Create Account
            <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </Button>

          <p className="text-center text-white/40 text-sm mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-[#FFD700] hover:underline">
              Log in
            </Link>
          </p>
        </form>
      </div>
    </section>
  );
}
