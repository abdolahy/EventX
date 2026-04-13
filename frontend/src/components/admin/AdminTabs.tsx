import { Button } from "@/components/ui/button";
import { Building2, Shield } from "lucide-react";

interface AdminTabsProps {
  activeTab: "organizations" | "moderation";
  onTabChange: (tab: "organizations" | "moderation") => void;
}

/**
 * Admin Dashboard Tab Navigation
 * Switches between Organizations and Moderation views
 */
export function AdminTabs({ activeTab, onTabChange }: AdminTabsProps) {
  return (
    <div className="mb-8 flex gap-3">
      <Button
        size="sm"
        className={
          activeTab === "organizations"
            ? "bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full"
            : "border-white/20 text-white hover:bg-white/10 rounded-full"
        }
        variant={activeTab === "organizations" ? "default" : "outline"}
        onClick={() => onTabChange("organizations")}
      >
        <Building2 className="w-4 h-4 mr-2" />
        Organizations
      </Button>
      <Button
        size="sm"
        className={
          activeTab === "moderation"
            ? "bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full"
            : "border-white/20 text-white hover:bg-white/10 rounded-full"
        }
        variant={activeTab === "moderation" ? "default" : "outline"}
        onClick={() => onTabChange("moderation")}
      >
        <Shield className="w-4 h-4 mr-2" />
        Moderation
      </Button>
    </div>
  );
}
