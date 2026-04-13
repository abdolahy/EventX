"use client";

import { Button } from "@/components/ui/button";
import { ArrowRight, UserPlus, Building2 } from "lucide-react";
import Link from "next/link";

export function RegistrationSection() {
  return (
    <section id="register" className="py-24 relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
            Join <span className="gradient-text">Eventix</span>
          </h2>
          <p className="text-lg text-white/60">
            Create your account and discover amazing events worldwide
          </p>
        </div>

        {/* Sign Up Options */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* User Sign Up */}
          <div className="rounded-3xl glass-card p-8 text-center">
            <div className="h-16 w-16 rounded-full bg-gradient-to-br from-[#FFD700]/20 to-[#FF6B35]/20 flex items-center justify-center mx-auto mb-6">
              <UserPlus className="h-8 w-8 text-[#FFD700]" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">Sign Up as User</h3>
            <p className="text-white/60 mb-6">
              Discover and book events that match your interests
            </p>
            <Button
              className="w-full bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full py-6 text-lg group"
              asChild
            >
              <Link href="/signup/user">
                Get Started
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </div>

          {/* Organization Sign Up */}
          <div className="rounded-3xl glass-card p-8 text-center">
            <div className="h-16 w-16 rounded-full bg-gradient-to-br from-[#FF6B35]/20 to-[#FFD700]/20 flex items-center justify-center mx-auto mb-6">
              <Building2 className="h-8 w-8 text-[#FF6B35]" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">Sign Up as Organization</h3>
            <p className="text-white/60 mb-6">
              Create and manage events for your community
            </p>
            <Button
              className="w-full bg-gradient-to-r from-[#FF6B35] to-[#FFD700] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full py-6 text-lg group"
              asChild
            >
              <Link href="/signup/organization">
                Get Started
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </div>
        </div>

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
