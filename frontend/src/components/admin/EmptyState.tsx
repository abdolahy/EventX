import { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

/**
 * Empty State Component
 * Displays when no data is available
 */
export function EmptyState({ icon: Icon, title, description }: EmptyStateProps) {
  return (
    <div className="glass-card rounded-3xl border border-white/10 p-12 text-center">
      <Icon className="w-12 h-12 text-white/40 mx-auto mb-4" />
      <h3 className="text-lg font-medium text-white mb-1">{title}</h3>
      <p className="text-sm text-white/60">{description}</p>
    </div>
  );
}
