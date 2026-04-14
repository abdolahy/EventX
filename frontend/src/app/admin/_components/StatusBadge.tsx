import { Ban, CheckCircle, RefreshCw, XCircle } from "lucide-react";

type Props = {
  status: string;
  isBanned?: boolean;
};

const pillBase =
  "inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border";

export function StatusBadge({ status, isBanned }: Props) {
  if (isBanned) {
    return (
      <span className={`${pillBase} bg-red-500/20 text-red-400 border-red-500/30`}>
        <Ban className="w-3 h-3" /> Banned
      </span>
    );
  }
  switch (status) {
    case "APPROVED":
      return (
        <span className={`${pillBase} bg-emerald-500/20 text-emerald-400 border-emerald-500/30`}>
          <CheckCircle className="w-3 h-3" /> Approved
        </span>
      );
    case "PENDING":
      return (
        <span className={`${pillBase} bg-amber-500/20 text-amber-400 border-amber-500/30`}>
          <RefreshCw className="w-3 h-3" /> Pending
        </span>
      );
    case "REJECTED":
      return (
        <span className={`${pillBase} bg-red-500/20 text-red-400 border-red-500/30`}>
          <XCircle className="w-3 h-3" /> Rejected
        </span>
      );
    default:
      return <span className="text-xs text-white/60">{status}</span>;
  }
}
