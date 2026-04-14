import {
  Calendar,
  Clock,
  MapPin,
  MessageSquare,
  RefreshCw,
  User,
  Users,
  Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AdminOrganization } from "@/lib/api";
import type { EventWithCounts } from "../_types";
import { AdminSubHeader } from "./AdminSubHeader";
import { StatusBadge } from "./StatusBadge";

type Props = {
  org: AdminOrganization;
  events: EventWithCounts[];
  loading: boolean;
  onBack: () => void;
  onRefresh: () => void;
  onLogout: () => void;
  onViewEvent: (event: EventWithCounts) => void;
};

export function OrgDetailView({
  org,
  events,
  loading,
  onBack,
  onRefresh,
  onLogout,
  onViewEvent,
}: Props) {
  return (
    <div className="min-h-screen bg-[#0A0F1C] text-white relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A0F1C] via-[#0d1220] to-[#1a0f2e]" />
      <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-[#FFD700]/5 rounded-full blur-[120px]" />

      <AdminSubHeader
        title={org.name}
        subtitle="Organization Details"
        onBack={onBack}
        onRefresh={onRefresh}
        onLogout={onLogout}
      />

      <div className="relative z-10 container mx-auto px-4 py-6 max-w-5xl">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <RefreshCw className="w-8 h-8 animate-spin text-white/50" />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="glass-card border border-white/10 rounded-2xl p-6">
              <h2 className="text-lg font-semibold mb-2">Organization Information</h2>
              <p className="text-white/50">{org.description || "No description"}</p>
              <div className="flex gap-4 mt-4 text-sm">
                <span>
                  Status:{" "}
                  <StatusBadge status={org.approvalStatus} isBanned={org.user?.isBanned} />
                </span>
                <span className="text-white/50">
                  Created: {new Date(org.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div className="glass-card border border-white/10 rounded-2xl p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <User className="w-5 h-5" />
                Owner
              </h2>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-[#FFD700]/10 flex items-center justify-center">
                  <User className="w-6 h-6 text-[#FFD700]" />
                </div>
                <div>
                  <p className="font-medium">
                    {org.user?.firstName} {org.user?.lastName}
                  </p>
                  <p className="text-sm text-white/50">@{org.user?.username}</p>
                  <p className="text-sm text-white/50">{org.user?.email}</p>
                </div>
              </div>
            </div>

            <div className="glass-card border border-white/10 rounded-2xl p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Events ({events.length})
              </h2>
              {events.length === 0 ? (
                <p className="text-white/50">No events created yet.</p>
              ) : (
                <div className="space-y-3">
                  {events.map((event) => (
                    <div
                      key={event.id}
                      className="border border-white/10 rounded-2xl p-4 hover:bg-white/5 cursor-pointer transition-colors"
                      onClick={() => onViewEvent(event)}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-medium">{event.title}</h3>
                          <p className="text-sm text-white/50 line-clamp-1">
                            {event.description}
                          </p>
                          <div className="flex gap-4 mt-2 text-xs text-white/50">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {new Date(event.startTime).toLocaleDateString()}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {event.locationType}
                            </span>
                            <span className="flex items-center gap-1">
                              <Users className="w-3 h-3" />
                              {event._count?.bookings ?? 0} bookings
                            </span>
                            <span className="flex items-center gap-1">
                              <MessageSquare className="w-3 h-3" />
                              {event._count?.comments ?? 0} comments
                            </span>
                          </div>
                        </div>
                        <Button size="sm" variant="ghost">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
