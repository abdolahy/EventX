import { AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = {
  open: boolean;
  targetLabel: string;
  reason: string;
  loading: boolean;
  onReasonChange: (value: string) => void;
  onCancel: () => void;
  onSubmit: () => void;
};

export function WarnDialog({
  open,
  targetLabel,
  reason,
  loading,
  onReasonChange,
  onCancel,
  onSubmit,
}: Props) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="glass-card rounded-3xl border border-white/10 p-6 w-full max-w-md">
        <h3 className="text-xl font-bold text-white mb-4">Issue Warning</h3>
        <p className="text-sm text-white/70 mb-4">
          To: <span className="text-[#FFD700]">{targetLabel}</span>
        </p>
        <div className="space-y-4">
          <div>
            <Label className="text-white/70">Reason for warning</Label>
            <Input
              value={reason}
              onChange={(e) => onReasonChange(e.target.value)}
              placeholder="Enter warning reason..."
              className="bg-white/5 border-white/10 text-white mt-2"
            />
          </div>
          <div className="flex items-center gap-3 justify-end">
            <Button
              variant="outline"
              onClick={onCancel}
              className="border-white/20 text-white/70 hover:bg-white/10"
            >
              Cancel
            </Button>
            <Button
              onClick={onSubmit}
              disabled={loading}
              className="bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 border-amber-500/30"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <AlertTriangle className="w-4 h-4 mr-1" />
              )}
              Issue Warning
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
