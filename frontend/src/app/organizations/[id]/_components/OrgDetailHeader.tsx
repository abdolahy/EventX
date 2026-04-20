"use client";

// Hero card at the top of a public org profile.
//
// Renders the org name, description, badges (owner / member / pending /
// admin view), and the primary call-to-action. The CTA switches between
// "Sign up", "Manage", "Go to Dashboard", "Pending", or "Join" based on
// the viewer's relationship to the org.

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Building2,
  Users,
  UserPlus,
  Loader2,
  CheckCircle,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { OrgDetail } from "../_hooks/useOrgDetail";

type Props = {
  org: OrgDetail;
  isOwner: boolean;
  isAdmin: boolean;
  isLoggedIn: boolean;
  joining: boolean;
  onJoin: () => void;
  onSignup: () => void;
};

export function OrgDetailHeader({
  org,
  isOwner,
  isAdmin,
  isLoggedIn,
  joining,
  onJoin,
  onSignup,
}: Props) {
  const router = useRouter();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-3xl border border-white/10 p-8 mb-8"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center shrink-0">
            <Building2 className="w-8 h-8 text-[var(--color-accent)]" />
          </div>
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold text-white">{org.name}</h1>
              {isOwner && (
                <Badge className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] text-[var(--color-accent-contrast)] border-0">
                  Owner
                </Badge>
              )}
              {org.membershipStatus === "APPROVED" && !isOwner && (
                <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Member
                </Badge>
              )}
              {org.membershipStatus === "PENDING" && (
                <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">
                  <Clock className="w-3 h-3 mr-1" />
                  Pending
                </Badge>
              )}
              {isAdmin && !isOwner && (
                <Badge className="bg-rose-500/20 text-rose-200 border-rose-500/30">
                  <ShieldCheck className="w-3 h-3 mr-1" />
                  Admin view
                </Badge>
              )}
            </div>
            <p className="text-white/60 max-w-xl">
              {org.description || "No description available"}
            </p>
            <div className="flex items-center gap-4 text-sm text-white/50 mt-4">
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[var(--color-accent)]" />
                {org.memberCount || 0} members
              </span>
              <span>Created {new Date(org.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {!isLoggedIn ? (
          <Button
            onClick={onSignup}
            className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Sign Up to Join
          </Button>
        ) : isOwner ? (
          <Button
            onClick={() => router.push("/dashboard/org")}
            className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold"
          >
            Manage Organization
          </Button>
        ) : org.membershipStatus === "APPROVED" ? (
          <Button
            onClick={() => router.push("/dashboard")}
            className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold"
          >
            Go to Dashboard
          </Button>
        ) : org.membershipStatus === "PENDING" ? (
          <Button
            disabled
            className="bg-[var(--color-surface)]/80 border border-[var(--color-accent)]/40 text-[var(--color-accent)] opacity-100"
          >
            <Clock className="w-4 h-4 mr-2" />
            Pending Approval
          </Button>
        ) : (
          <Button
            onClick={onJoin}
            disabled={joining}
            className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold"
          >
            {joining ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <UserPlus className="w-4 h-4 mr-2" />
            )}
            Join Organization
          </Button>
        )}
      </div>
    </motion.div>
  );
}
