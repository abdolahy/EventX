import { Button } from "@/components/ui/button";
import { Shield, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";

interface AdminHeaderProps {
  adminUsername: string;
  activeTab: "organizations" | "moderation";
  isLoading: boolean;
  onRefresh: () => void;
  onLogout: () => void;
}

/**
 * Admin Dashboard Header
 * Displays admin info and action buttons
 */
export function AdminHeader({ 
  adminUsername, 
  activeTab, 
  isLoading, 
  onRefresh, 
  onLogout 
}: AdminHeaderProps) {
  const router = useRouter();

  return (
    <div className="relative z-10 border-b border-white/10 bg-white/5 backdrop-blur-xl">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#FFD700] to-[#FF6B35] flex items-center justify-center shadow-lg">
              <Shield className="w-7 h-7 text-[#0A0F1C]" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white tracking-tight">
                Admin <span className="gradient-text">Dashboard</span>
              </h1>
              <p className="text-sm text-white/60">
                Logged in as <span className="font-medium text-[#FFD700]">{adminUsername}</span>
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={onRefresh}
              disabled={isLoading}
              className="border-white/20 text-white hover:bg-white/10 rounded-full"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onLogout} 
              className="border-white/20 text-white hover:bg-white/10 rounded-full"
            >
              Logout
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => router.push("/")} 
              className="border-white/20 text-white hover:bg-white/10 rounded-full"
            >
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
