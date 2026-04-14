import { RefreshCw } from "lucide-react";

interface LoadingStateProps {
  message?: string;
}

/**
 * Loading State Component
 * Displays loading spinner with optional message
 */
export function LoadingState({ message = "Loading..." }: LoadingStateProps) {
  return (
    <div className="glass-card rounded-3xl border border-white/10 p-12 text-center">
      <RefreshCw className="w-8 h-8 animate-spin text-[#FFD700] mx-auto mb-2" />
      <p className="text-sm text-white/60">{message}</p>
    </div>
  );
}
