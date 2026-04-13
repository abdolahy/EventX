"use client";

import { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import {
  Bell,
  Gamepad2,
  Trophy,
  TrendingUp,
  Users,
  Search,
  Zap,
  Swords,
  Crown,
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
  { id: 1, text: "Won a match against", highlight: "Player123", time: "2 min ago", icon: Trophy, iconBg: "bg-yellow-500" },
  { id: 2, text: "Started a quick match", highlight: "", time: "1 hour ago", icon: Zap, iconBg: "bg-emerald-500" },
  { id: 3, text: "Friend request from", highlight: "Alex", time: "3 hours ago", icon: Users, iconBg: "bg-blue-500" },
  { id: 4, text: "Joined tournament", highlight: "Daily Cup", time: "1 day ago", icon: Crown, iconBg: "bg-purple-500" },
];

const onlineFriends = [
  { id: 1, name: "Alex", avatar: "A", color: "bg-blue-500" },
  { id: 2, name: "Sarah", avatar: "S", color: "bg-pink-500" },
  { id: 3, name: "Mike", avatar: "M", color: "bg-orange-500" },
  { id: 4, name: "Emma", avatar: "E", color: "bg-purple-500" },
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
          <h1 className="text-2xl font-semibold text-white">Welcome back, {user?.firstName || "Alex"}</h1>
          <p className="text-sm text-gray-500 mt-0.5">Here&apos;s what&apos;s happening in your gaming world</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
            <Input
              placeholder="Search games, friends..."
              className="w-64 pl-10 bg-[#141414] border-white/10 text-white placeholder:text-gray-600"
            />
          </div>
          <button className="relative p-2 text-gray-400 hover:text-white transition-colors">
            <Bell className="h-5 w-5" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500" />
          </button>
          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-sm font-semibold">
            {user?.firstName?.[0] || "A"}
          </div>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <StatCard
          title="Total Games"
          value="128"
          trend="12%"
          trendUp={true}
          icon={Gamepad2}
          iconBg="bg-orange-500"
        />
        <StatCard
          title="Win Rate"
          value="68%"
          trend="5%"
          trendUp={true}
          icon={TrendingUp}
          iconBg="bg-emerald-500"
        />
        <StatCard
          title="Tournaments"
          value="24"
          trend="3"
          trendUp={true}
          icon={Trophy}
          iconBg="bg-purple-500"
        />
        <StatCard
          title="Friends"
          value="42"
          trend="2"
          trendUp={true}
          icon={Users}
          iconBg="bg-blue-500"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Pong Game Card */}
        <div className="lg:col-span-2">
          <div className="bg-[#141414] rounded-2xl p-6 border border-white/5">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold text-white">Pong</h2>
                <p className="text-sm text-gray-500 mt-0.5">Play the classic pong game</p>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-medium text-emerald-500">1,234 playing</span>
              </div>
            </div>

            {/* Game Preview Area */}
            <div className="relative bg-[#0c0c0c] rounded-xl h-48 mb-6 overflow-hidden">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative w-full h-full">
                  {/* Pong field visualization */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full px-8">
                    <div className="flex items-center justify-between">
                      <div className="h-16 w-2 bg-white/80 rounded-full" />
                      <div className="h-3 w-3 bg-white rounded-full" />
                      <div className="h-16 w-2 bg-white/80 rounded-full" />
                    </div>
                  </div>
                  {/* Center line */}
                  <div className="absolute top-0 bottom-0 left-1/2 w-px bg-white/10" />
                </div>
              </div>
            </div>

            {/* Game Mode Buttons */}
            <div className="flex gap-3">
              <Button className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-medium h-11">
                <Zap className="h-4 w-4 mr-2" />
                Quick Match
              </Button>
              <Button variant="outline" className="flex-1 border-white/10 bg-transparent hover:bg-white/5 text-white font-medium h-11">
                <Swords className="h-4 w-4 mr-2" />
                1v1 Battle
              </Button>
              <Button variant="outline" className="flex-1 border-white/10 bg-transparent hover:bg-white/5 text-white font-medium h-11">
                <Crown className="h-4 w-4 mr-2" />
                Tournament
              </Button>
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

          {/* Online Friends */}
          <div className="bg-[#141414] rounded-2xl p-5 border border-white/5">
            <h3 className="text-base font-semibold text-white mb-4">Online Friends</h3>
            <div className="flex -space-x-2">
              {onlineFriends.map((friend) => (
                <div
                  key={friend.id}
                  className={cn(
                    "h-10 w-10 rounded-full flex items-center justify-center text-white text-sm font-medium ring-2 ring-[#141414]",
                    friend.color
                  )}
                  title={friend.name}
                >
                  {friend.avatar}
                </div>
              ))}
              <div className="h-10 w-10 rounded-full bg-[#1a1a1a] flex items-center justify-center text-gray-500 text-xs font-medium ring-2 ring-[#141414]">
                +5
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
