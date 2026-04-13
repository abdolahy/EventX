import { Ban, CheckCircle, RefreshCw, XCircle } from "lucide-react";

interface StatusBadgeProps {
  status: string;
  isBanned?: boolean;
}

/**
 * Status Badge Component
 * Displays organization approval status or user ban status
 */
export function StatusBadge({ status, isBanned }: StatusBadgeProps) {
  if (isBanned) {
    return (
      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-red-500/20 text-red-400 border border-red-500/30">
        <Ban className="w-3 h-3" /> Banned
      </span>
    );
  }

  switch (status) {
    case "APPROVED":
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
          <CheckCircle className="w-3 h-3" /> Approved
        </span>
      );
    case "PENDING":
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-amber-500/20 text-amber-400 border border-amber-500/30">
          <RefreshCw className="w-3 h-3" /> Pending
        </span>
      );
    case "REJECTED":
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-red-500/20 text-red-400 border border-red-500/30">
          <XCircle className="w-3 h-3" /> Rejected
        </span>
      );
    default:
      return <span className="text-xs text-white/60">{status}</span>;
  }
}
