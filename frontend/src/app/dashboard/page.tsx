"use client";

import { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import {
  Bell,
  Calendar,
  Ticket,
  TrendingUp,
  Heart,
  Search,
  MapPin,
  Clock,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BannedScreen } from "@/components/BannedScreen";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string;
  trend: string;
  trendUp: boolean;
  icon: React.ElementType;
  iconBg: string;
}

function StatCard({ title, value, trend, trendUp, icon: Icon, iconBg }: StatCardProps) {
  return (
    <div className="bg-[#141414] rounded-2xl p-5 border border-white/5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <p className="text-2xl font-bold text-white mt-1">{value}</p>
          <div className="flex items-center gap-1 mt-2">
            <span className={cn("text-xs", trendUp ? "text-emerald-500" : "text-red-500")}>
              {trendUp ? "↑" : "↓"} {trend}
            </span>
            <span className="text-xs text-gray-600">vs last month</span>
          </div>
        </div>
        <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center", iconBg)}>
          <Icon className="h-5 w-5 text-white" />
        </div>
      </div>
    </div>
  );
}

const activities = [
  { id: 1, text: "Registered for", highlight: "Tech Summit 2024", time: "2 min ago", icon: Ticket, iconBg: "bg-yellow-500" },
  { id: 2, text: "Saved event", highlight: "Music Festival", time: "1 hour ago", icon: Heart, iconBg: "bg-pink-500" },
  { id: 3, text: "Upcoming event", highlight: "Art Expo", time: "Tomorrow", icon: Clock, iconBg: "bg-blue-500" },
  { id: 4, text: "Event reminder", highlight: "Sports Championship", time: "In 3 days", icon: Bell, iconBg: "bg-purple-500" },
];

const upcomingEvents = [
  { id: 1, name: "Tech Summit", date: "Mar 15", color: "bg-blue-500" },
  { id: 2, name: "Music Fest", date: "Apr 20", color: "bg-pink-500" },
  { id: 3, name: "Art Expo", date: "May 5", color: "bg-orange-500" },
  { id: 4, name: "Sports Day", date: "Jun 10", color: "bg-purple-500" },
];

export default function UserDashboard() {
  const { user, loading: authLoading, isBanned, signOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [authLoading, user, router]);

  if (authLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0a]">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (isBanned) {
    return <BannedScreen onSignOut={signOut} userName={user?.firstName} />;
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-white">Welcome back, {user?.firstName || "User"}</h1>
          <p className="text-sm text-gray-500 mt-0.5">Discover amazing events happening around you</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
            <Input
              placeholder="Search events..."
              className="w-64 pl-10 bg-[#141414] border-white/10 text-white placeholder:text-gray-600"
            />
          </div>
          <button className="relative p-2 text-gray-400 hover:text-white transition-colors">
            <Bell className="h-5 w-5" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500" />
          </button>
          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-[#FFD700] to-[#FF6B35] flex items-center justify-center text-[#0A0F1C] text-sm font-semibold">
            {user?.firstName?.[0] || "U"}
          </div>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <StatCard
          title="Events Attended"
          value="12"
          trend="3"
          trendUp={true}
          icon={Calendar}
          iconBg="bg-orange-500"
        />
        <StatCard
          title="Upcoming Events"
          value="5"
          trend="2"
          trendUp={true}
          icon={Clock}
          iconBg="bg-emerald-500"
        />
        <StatCard
          title="Saved Events"
          value="18"
          trend="4"
          trendUp={true}
          icon={Heart}
          iconBg="bg-pink-500"
        />
        <StatCard
          title="Tickets Booked"
          value="8"
          trend="1"
          trendUp={true}
          icon={Ticket}
          iconBg="bg-blue-500"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recommended Events Card */}
        <div className="lg:col-span-2">
          <div className="bg-[#141414] rounded-2xl p-6 border border-white/5">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-[#FFD700]" />
                  Recommended For You
                </h2>
                <p className="text-sm text-gray-500 mt-0.5">Based on your interests</p>
              </div>
              <Button variant="outline" className="border-white/10 bg-transparent hover:bg-white/5 text-white text-sm">
                View All Events
              </Button>
            </div>

            {/* Event Cards */}
            <div className="space-y-4">
              <div className="bg-[#0c0c0c] rounded-xl p-4 hover:bg-[#151515] transition-colors cursor-pointer">
                <div className="flex gap-4">
                  <div className="w-24 h-24 rounded-lg bg-gradient-to-br from-[#FFD700] to-[#FF6B35] flex items-center justify-center shrink-0">
                    <Calendar className="h-8 w-8 text-[#0A0F1C]" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-white font-semibold mb-1">Tech Summit 2024</h3>
                    <p className="text-sm text-gray-500 mb-2">Join the biggest tech conference of the year</p>
                    <div className="flex items-center gap-4 text-xs text-gray-600">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        San Francisco, CA
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        March 15-17
                      </span>
                    </div>
                  </div>
                  <Button className="bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full">
                    Get Tickets
                  </Button>
                </div>
              </div>

              <div className="bg-[#0c0c0c] rounded-xl p-4 hover:bg-[#151515] transition-colors cursor-pointer">
                <div className="flex gap-4">
                  <div className="w-24 h-24 rounded-lg bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center shrink-0">
                    <Calendar className="h-8 w-8 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-white font-semibold mb-1">Global Music Festival</h3>
                    <p className="text-sm text-gray-500 mb-2">Three days of incredible live performances</p>
                    <div className="flex items-center gap-4 text-xs text-gray-600">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        New York, NY
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        April 20-22
                      </span>
                    </div>
                  </div>
                  <Button className="bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full">
                    Get Tickets
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Recent Activity */}
          <div className="bg-[#141414] rounded-2xl p-5 border border-white/5">
            <h3 className="text-base font-semibold text-white mb-4">Recent Activity</h3>
            <div className="space-y-4">
              {activities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3">
                  <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center shrink-0", activity.iconBg)}>
                    <activity.icon className="h-4 w-4 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-400">
                      {activity.text}{" "}
                      {activity.highlight && (
                        <span className="text-white">{activity.highlight}</span>
                      )}
                    </p>
                    <p className="text-xs text-gray-600 mt-0.5">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Events */}
          <div className="bg-[#141414] rounded-2xl p-5 border border-white/5">
            <h3 className="text-base font-semibold text-white mb-4">Your Upcoming Events</h3>
            <div className="space-y-3">
              {upcomingEvents.map((event) => (
                <div
                  key={event.id}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center shrink-0", event.color)}>
                    <Calendar className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{event.name}</p>
                    <p className="text-xs text-gray-500">{event.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
