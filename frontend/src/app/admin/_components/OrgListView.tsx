// Organization list for the admin dashboard.
//
// This is the whole admin UI these days: a filterable table of organizations
// with approve / reject actions for the ones that are still pending review.
// Anything moderation-related (flagged comments, user bans, reports) was
// removed — org approval is the single admin responsibility.

import { Building2, CheckCircle, RefreshCw, Users, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AdminOrganization } from "@/lib/api";
import type { OrgFilter } from "../_types";
import { StatusBadge } from "./StatusBadge";

// Order matters — this is the order the filter pills render in.
const FILTERS: OrgFilter[] = ["all", "pending", "approved", "rejected"];

type ReviewStatus = "APPROVED" | "REJECTED";

type Props = {
  organizations: AdminOrganization[];
  loading: boolean;
  filter: OrgFilter;
  actionLoading: string | null;
  onFilterChange: (filter: OrgFilter) => void;
  onReview: (id: string, name: string, status: ReviewStatus) => void;
};

export function OrgListView({
  organizations,
  loading,
  filter,
  actionLoading,
  onFilterChange,
  onReview,
}: Props) {
  return (
    <div className="mb-6">
      <Header count={organizations.length} filter={filter} onFilterChange={onFilterChange} />

      {loading ? (
        <EmptyState icon={<RefreshCw className="w-8 h-8 animate-spin text-[var(--color-accent)] mx-auto mb-2" />}>
          <p className="text-sm text-white/60">Loading organizations...</p>
        </EmptyState>
      ) : organizations.length === 0 ? (
        <EmptyState icon={<Users className="w-12 h-12 text-white/40 mx-auto mb-4" />}>
          <h3 className="text-lg font-medium text-white mb-1">No Organizations</h3>
          <p className="text-sm text-white/60">
            No {filter !== "all" ? filter : ""} organizations found.
          </p>
        </EmptyState>
      ) : (
        <OrgTable
          organizations={organizations}
          actionLoading={actionLoading}
          onReview={onReview}
        />
      )}
    </div>
  );
}

// --- Header (title + filter pills) -----------------------------------------

function Header({
  count,
  filter,
  onFilterChange,
}: {
  count: number;
  filter: OrgFilter;
  onFilterChange: (filter: OrgFilter) => void;
}) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-3">
        <Building2 className="w-6 h-6 text-[var(--color-accent)]" />
        <h2 className="text-2xl font-bold text-white">Organizations</h2>
        <span className="text-sm text-white/60">({count})</span>
      </div>
      <div className="flex gap-2 bg-white/5 p-1.5 rounded-2xl border border-white/10">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => onFilterChange(f)}
            className={`px-4 py-2 text-sm font-medium rounded-xl transition-all ${
              filter === f
                ? "bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] text-[var(--color-accent-contrast)] shadow-lg"
                : "text-white/70 hover:text-white hover:bg-white/10"
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>
    </div>
  );
}

// --- Empty / loading card --------------------------------------------------

function EmptyState({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="glass-card rounded-3xl border border-white/10 p-12 text-center">
      {icon}
      {children}
    </div>
  );
}

// --- Data table ------------------------------------------------------------

function OrgTable({
  organizations,
  actionLoading,
  onReview,
}: {
  organizations: AdminOrganization[];
  actionLoading: string | null;
  onReview: (id: string, name: string, status: ReviewStatus) => void;
}) {
  return (
    <div className="glass-card rounded-3xl border border-white/10 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 bg-white/5">
              <Th>Organization</Th>
              <Th>Owner</Th>
              <Th>Email</Th>
              <Th>Status</Th>
              <Th>Created</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {organizations.map((org) => (
              <OrgRow
                key={org.id}
                org={org}
                busy={actionLoading === org.id}
                onReview={onReview}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Th({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <th className={`text-left py-4 px-4 font-medium text-white ${className}`}>{children}</th>
  );
}

// --- Row -------------------------------------------------------------------

function OrgRow({
  org,
  busy,
  onReview,
}: {
  org: AdminOrganization;
  busy: boolean;
  onReview: (id: string, name: string, status: ReviewStatus) => void;
}) {
  return (
    <tr className="border-b border-white/10 last:border-0 hover:bg-white/5 transition-colors">
      <td className="py-4 px-4">
        <p className="font-medium text-white">{org.name}</p>
        {org.description && (
          <p className="text-xs text-white/50 line-clamp-1">{org.description}</p>
        )}
      </td>
      <td className="py-4 px-4">
        <p className="text-sm text-white">
          {org.user?.firstName} {org.user?.lastName}
        </p>
        {org.user?.username && (
          <p className="text-xs text-white/50">@{org.user.username}</p>
        )}
      </td>
      <td className="py-4 px-4 text-white/60">{org.user?.email}</td>
      <td className="py-4 px-4">
        <StatusBadge status={org.approvalStatus} />
      </td>
      <td className="py-4 px-4 text-white/60">
        {new Date(org.createdAt).toLocaleDateString()}
      </td>
      <td className="py-3 px-4">
        <RowActions org={org} busy={busy} onReview={onReview} />
      </td>
    </tr>
  );
}

function RowActions({
  org,
  busy,
  onReview,
}: {
  org: AdminOrganization;
  busy: boolean;
  onReview: (id: string, name: string, status: ReviewStatus) => void;
}) {
  const status = org.approvalStatus;

  // Pending orgs get the full approve/reject pair. A previously rejected org
  // can still be approved later (a re-review), but approved orgs are terminal
  // from this panel's perspective — no un-approve, no ban.
  return (
    <div className="flex items-center justify-end gap-2">
      {status === "PENDING" && (
        <>
          <ApproveButton busy={busy} onClick={() => onReview(org.id, org.name, "APPROVED")} />
          <RejectButton busy={busy} onClick={() => onReview(org.id, org.name, "REJECTED")} />
        </>
      )}
      {status === "REJECTED" && (
        <ApproveButton busy={busy} onClick={() => onReview(org.id, org.name, "APPROVED")} />
      )}
    </div>
  );
}

function ApproveButton({ busy, onClick }: { busy: boolean; onClick: () => void }) {
  return (
    <Button
      size="sm"
      variant="outline"
      className="text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10"
      onClick={onClick}
      disabled={busy}
    >
      {busy ? (
        <RefreshCw className="w-3.5 h-3.5 mr-1 animate-spin" />
      ) : (
        <CheckCircle className="w-3.5 h-3.5 mr-1" />
      )}
      Approve
    </Button>
  );
}

function RejectButton({ busy, onClick }: { busy: boolean; onClick: () => void }) {
  return (
    <Button
      size="sm"
      variant="outline"
      className="text-amber-400 hover:text-amber-300 hover:bg-amber-500/10"
      onClick={onClick}
      disabled={busy}
    >
      <XCircle className="w-3.5 h-3.5 mr-1" />
      Reject
    </Button>
  );
}
