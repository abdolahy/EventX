// Top bar for the admin dashboard.
//
// Purely presentational — it shows who is logged in and exposes three
// actions (refresh the org list, log out, go back home). All state and
// handlers are provided by the parent page.

import { RefreshCw, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  adminUsername: string;
  // True while an org-list reload is in flight; drives the spinning icon
  // and disables the refresh button to prevent overlapping requests.
  refreshing: boolean;
  onRefresh: () => void;
  onLogout: () => void;
  onBackHome: () => void;
};

export function AdminHeader({
  adminUsername,
  refreshing,
  onRefresh,
  onLogout,
  onBackHome,
}: Props) {
  return (
    <div className="relative z-10 border-b border-white/10 bg-white/5 backdrop-blur-xl">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-strong)] flex items-center justify-center shadow-lg">
              <Shield className="w-7 h-7 text-[var(--color-accent-contrast)]" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white tracking-tight">
                Admin <span className="gradient-text">Dashboard</span>
              </h1>
              <p className="text-sm text-white/60">
                Logged in as{" "}
                <span className="font-medium text-[var(--color-accent)]">{adminUsername}</span>
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={onRefresh}
              disabled={refreshing}
              className="border-white/20 text-white hover:bg-white/10 rounded-full"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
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
              onClick={onBackHome}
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
