import {
  Ban,
  Building2,
  CheckCircle,
  RefreshCw,
  Users,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AdminOrganization } from "@/lib/api";
import type { OrgFilter } from "../_types";
import { StatusBadge } from "./StatusBadge";

const FILTERS: OrgFilter[] = ["all", "pending", "approved", "banned"];

type Props = {
  organizations: AdminOrganization[];
  loading: boolean;
  filter: OrgFilter;
  actionLoading: string | null;
  onFilterChange: (filter: OrgFilter) => void;
  onViewOrg: (org: AdminOrganization) => void;
  onReview: (id: string, name: string, status: "APPROVED" | "REJECTED") => void;
  onBan: (id: string, name: string) => void;
  onUnban: (id: string, name: string) => void;
};

export function OrgListView({
  organizations,
  loading,
  filter,
  actionLoading,
  onFilterChange,
  onViewOrg,
  onReview,
  onBan,
  onUnban,
}: Props) {
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Building2 className="w-6 h-6 text-[#FFD700]" />
          <h2 className="text-2xl font-bold text-white">Organizations</h2>
          <span className="text-sm text-white/60">({organizations.length})</span>
        </div>
        <div className="flex gap-2 bg-white/5 p-1.5 rounded-2xl border border-white/10">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => onFilterChange(f)}
              className={`px-4 py-2 text-sm font-medium rounded-xl transition-all ${
                filter === f
                  ? "bg-gradient-to-r from-[#FFD700] to-[#FF6B35] text-[#1a100a] shadow-lg"
                  : "text-white/70 hover:text-white hover:bg-white/10"
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="glass-card rounded-3xl border border-white/10 p-12 text-center">
          <RefreshCw className="w-8 h-8 animate-spin text-[#FFD700] mx-auto mb-2" />
          <p className="text-sm text-white/60">Loading organizations...</p>
        </div>
      ) : organizations.length === 0 ? (
        <div className="glass-card rounded-3xl border border-white/10 p-12 text-center">
          <Users className="w-12 h-12 text-white/40 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-white mb-1">No Organizations</h3>
          <p className="text-sm text-white/60">
            No {filter !== "all" ? filter : ""} organizations found.
          </p>
        </div>
      ) : (
        <div className="glass-card rounded-3xl border border-white/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/5">
                  <th className="text-left py-4 px-4 font-medium text-white">Organization</th>
                  <th className="text-left py-4 px-4 font-medium text-white">Owner</th>
                  <th className="text-left py-4 px-4 font-medium text-white">Email</th>
                  <th className="text-left py-4 px-4 font-medium text-white">Status</th>
                  <th className="text-left py-4 px-4 font-medium text-white">Created</th>
                  <th className="text-right py-4 px-4 font-medium text-white">Actions</th>
                </tr>
              </thead>
              <tbody>
                {organizations.map((org) => (
                  <OrgRow
                    key={org.id}
                    org={org}
                    busy={actionLoading === org.id}
                    onViewOrg={onViewOrg}
                    onReview={onReview}
                    onBan={onBan}
                    onUnban={onUnban}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

type RowProps = {
  org: AdminOrganization;
  busy: boolean;
  onViewOrg: (org: AdminOrganization) => void;
  onReview: (id: string, name: string, status: "APPROVED" | "REJECTED") => void;
  onBan: (id: string, name: string) => void;
  onUnban: (id: string, name: string) => void;
};

function OrgRow({ org, busy, onViewOrg, onReview, onBan, onUnban }: RowProps) {
  const status = org.approvalStatus;
  const isBanned = org.user?.isBanned;

  return (
    <tr className="border-b border-white/10 last:border-0 hover:bg-white/5 transition-colors">
      <td className="py-4 px-4">
        <div className="cursor-pointer" onClick={() => onViewOrg(org)}>
          <p className="font-medium text-white hover:text-[#FFD700] hover:underline">
            {org.name}
          </p>
          {org.description && (
            <p className="text-xs text-white/50 line-clamp-1">{org.description}</p>
          )}
        </div>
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
        <StatusBadge status={status} isBanned={isBanned} />
      </td>
      <td className="py-4 px-4 text-white/60">
        {new Date(org.createdAt).toLocaleDateString()}
      </td>
      <td className="py-3 px-4">
        <div className="flex items-center justify-end gap-2">
          {status === "PENDING" && (
            <>
              <Button
                size="sm"
                variant="outline"
                className="text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10"
                onClick={() => onReview(org.id, org.name, "APPROVED")}
                disabled={busy}
              >
                <CheckCircle className="w-3.5 h-3.5 mr-1" />
                Approve
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="text-amber-400 hover:text-amber-300 hover:bg-amber-500/10"
                onClick={() => onReview(org.id, org.name, "REJECTED")}
                disabled={busy}
              >
                <XCircle className="w-3.5 h-3.5 mr-1" />
                Reject
              </Button>
            </>
          )}
          {status === "APPROVED" && !isBanned && (
            <Button
              size="sm"
              variant="destructive"
              onClick={() => onBan(org.id, org.name)}
              disabled={busy}
            >
              {busy ? (
                <RefreshCw className="w-3.5 h-3.5 mr-1 animate-spin" />
              ) : (
                <Ban className="w-3.5 h-3.5 mr-1" />
              )}
              Ban
            </Button>
          )}
          {isBanned && (
            <Button
              size="sm"
              variant="outline"
              className="text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10"
              onClick={() => onUnban(org.id, org.name)}
              disabled={busy}
            >
              {busy ? (
                <RefreshCw className="w-3.5 h-3.5 mr-1 animate-spin" />
              ) : (
                <CheckCircle className="w-3.5 h-3.5 mr-1" />
              )}
              Unban
            </Button>
          )}
          {status === "REJECTED" && !isBanned && (
            <Button
              size="sm"
              variant="outline"
              className="text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10"
              onClick={() => onReview(org.id, org.name, "APPROVED")}
              disabled={busy}
            >
              <CheckCircle className="w-3.5 h-3.5 mr-1" />
              Approve
            </Button>
          )}
        </div>
      </td>
    </tr>
  );
}
