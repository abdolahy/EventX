"use client";

import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ArrowRight, Calendar, MessageSquare, User, Building2, Ticket } from "lucide-react";
import Link from "next/link";
import { Navbar, Footer } from "@/components/landing";

export default function DashboardPage() {
  const { user, loading, isBanned } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Redirect to login if not authenticated
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex flex-col">
        <Navbar />
        <main className="flex-1 pt-24 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-white/60" />
        </main>
        <Footer />
      </div>
    );
  }

  if (isBanned) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#0A0F1C] to-[#1a1f3a] flex flex-col">
        <Navbar />
        <main className="flex-1 pt-32 flex items-center justify-center px-4">
          <Card className="w-full max-w-md bg-[#1a1f3a] border-red-500/20">
            <CardHeader>
              <CardTitle className="text-red-500">Account Banned</CardTitle>
              <CardDescription>Your account has been suspended</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-white/70 text-sm">
                Your account has been banned from our platform. Please contact support for more information.
              </p>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0A0F1C] to-[#1a1f3a] flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-32">
          {/* Welcome Section */}
          <div className="mb-12">
            <div className="inline-flex items-center gap-3 mb-4">
              <div className="h-12 w-12 rounded-full bg-gradient-to-br from-[#FFD700] to-[#FF6B35] flex items-center justify-center">
                <span className="text-lg font-bold text-[#0A0F1C]">
                  {user.firstName?.[0]?.toUpperCase() || "U"}
                </span>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">
                  Welcome back, {user.firstName || "User"}!
                </h1>
                <p className="text-white/60 text-sm mt-1">{user.email}</p>
              </div>
            </div>
            <p className="text-white/70 mt-4">
              Manage your events, messages, and profile from here.
            </p>
          </div>

          {/* Quick Actions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 mb-12">
            {/* Browse Events */}
            <Link href="/events">
              <Card className="h-full bg-gradient-to-br from-[#1a1f3a] to-[#0f1424] border-white/10 hover:border-[#FFD700]/50 hover:shadow-lg hover:shadow-[#FFD700]/20 transition-all cursor-pointer group">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between mb-2">
                    <Calendar className="h-8 w-8 text-[#FFD700]" />
                    <ArrowRight className="h-5 w-5 text-white/40 group-hover:text-[#FFD700] transition-colors" />
                  </div>
                  <CardTitle className="text-white">Browse Events</CardTitle>
                  <CardDescription>Discover and attend events</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-white/60 text-sm">Find exciting events happening around you</p>
                </CardContent>
              </Card>
            </Link>

            {/* Messages */}
            <Link href="/messages">
              <Card className="h-full bg-gradient-to-br from-[#1a1f3a] to-[#0f1424] border-white/10 hover:border-[#FFD700]/50 hover:shadow-lg hover:shadow-[#FFD700]/20 transition-all cursor-pointer group">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between mb-2">
                    <MessageSquare className="h-8 w-8 text-[#FFD700]" />
                    <ArrowRight className="h-5 w-5 text-white/40 group-hover:text-[#FFD700] transition-colors" />
                  </div>
                  <CardTitle className="text-white">Messages</CardTitle>
                  <CardDescription>View your conversations</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-white/60 text-sm">Stay connected with other users</p>
                </CardContent>
              </Card>
            </Link>

            {/* Profile */}
            <Link href="/profile">
              <Card className="h-full bg-gradient-to-br from-[#1a1f3a] to-[#0f1424] border-white/10 hover:border-[#FFD700]/50 hover:shadow-lg hover:shadow-[#FFD700]/20 transition-all cursor-pointer group">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between mb-2">
                    <User className="h-8 w-8 text-[#FFD700]" />
                    <ArrowRight className="h-5 w-5 text-white/40 group-hover:text-[#FFD700] transition-colors" />
                  </div>
                  <CardTitle className="text-white">My Profile</CardTitle>
                  <CardDescription>Update personal information</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-white/60 text-sm">Manage your account details</p>
                </CardContent>
              </Card>
            </Link>

            {/* My Bookings */}
            <Link href="/dashboard/bookings">
              <Card className="h-full bg-gradient-to-br from-[#1a1f3a] to-[#0f1424] border-white/10 hover:border-[#FFD700]/50 hover:shadow-lg hover:shadow-[#FFD700]/20 transition-all cursor-pointer group">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between mb-2">
                    <Ticket className="h-8 w-8 text-[#FFD700]" />
                    <ArrowRight className="h-5 w-5 text-white/40 group-hover:text-[#FFD700] transition-colors" />
                  </div>
                  <CardTitle className="text-white">My Bookings</CardTitle>
                  <CardDescription>View your event bookings</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-white/60 text-sm">Manage your booked events and QR codes</p>
                </CardContent>
              </Card>
            </Link>

            {/* Organization Dashboard (if organizer) */}
            {user.isOrganizer && (
              <Link href="/dashboard/org">
                <Card className="h-full bg-gradient-to-br from-[#1a1f3a] to-[#0f1424] border-white/10 hover:border-[#FFD700]/50 hover:shadow-lg hover:shadow-[#FFD700]/20 transition-all cursor-pointer group">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between mb-2">
                      <Building2 className="h-8 w-8 text-[#FFD700]" />
                      <ArrowRight className="h-5 w-5 text-white/40 group-hover:text-[#FFD700] transition-colors" />
                    </div>
                    <CardTitle className="text-white">Organization</CardTitle>
                    <CardDescription>Manage your organization</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-white/60 text-sm">Handle events and bookings</p>
                  </CardContent>
                </Card>
              </Link>
            )}
          </div>

          {/* Account Info Card */}
          <Card className="bg-gradient-to-br from-[#1a1f3a] to-[#0f1424] border-white/10">
            <CardHeader>
              <CardTitle className="text-white">Account Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <p className="text-white/60 text-sm font-medium mb-2">Email Address</p>
                  <p className="text-white font-medium">{user.email}</p>
                </div>
                <div>
                  <p className="text-white/60 text-sm font-medium mb-2">Full Name</p>
                  <p className="text-white font-medium">
                    {user.firstName} {user.lastName}
                  </p>
                </div>
                <div>
                  <p className="text-white/60 text-sm font-medium mb-2">Account Role</p>
                  <p className="inline-flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      user.role === "ADMIN"
                        ? "bg-red-500/20 text-red-400"
                        : user.isOrganizer
                        ? "bg-[#FFD700]/20 text-[#FFD700]"
                        : "bg-blue-500/20 text-blue-400"
                    }`}>
                      {user.role === "ORGANIZER" ? "Event Organizer" : user.role === "ADMIN" ? "Administrator" : "Regular User"}
                    </span>
                  </p>
                </div>
                {user.isOrganizer && (
                  <div>
                    <p className="text-white/60 text-sm font-medium mb-2">Status</p>
                    <p className="text-[#FFD700] font-medium">Active Organizer</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
