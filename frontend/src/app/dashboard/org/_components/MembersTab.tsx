"use client";

// "Members" tab body: pending join requests + current member roster.

import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import {
  EmptyMembersState,
  JoinRequestCard,
  MemberCard,
  type MemberRequest,
} from "./MemberCards";
import type { OrgMember } from "../_hooks/useOrgDashboard";

type Props = {
  requests: MemberRequest[];
  members: OrgMember[];
  actionLoading: string | null;
  onAction: (id: string, action: "approve" | "reject") => void;
  onRemove?: (id: string) => void;
};

export function MembersTab({ requests, members, actionLoading, onAction, onRemove }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-8"
    >
      {requests.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              Join Requests
              <span
                style={{ background: 'rgba(239,68,68,0.2)', borderRadius: 2 }}
                className="px-2 py-0.5 text-red-400 text-xs font-bold"
              >
                {requests.length}
              </span>
            </h3>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {requests.map((req, i) => (
              <JoinRequestCard
                key={req.id}
                request={req}
                index={i}
                actionLoading={actionLoading}
                onAction={onAction}
              />
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Current Followers</h3>
          <Badge
            variant="outline"
            style={{ border: '1px solid rgba(26,140,255,0.5)', color: '#1a8cff', borderRadius: 2 }}
          >
            {members.length} followers
          </Badge>
        </div>
        {members.length === 0 ? (
          <EmptyMembersState />
        ) : (
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {members.map((member, i) => (
              <MemberCard
                key={member.id}
                member={member}
                index={i}
                actionLoading={actionLoading}
                onRemove={onRemove}
                canRemove={member.role !== "OWNER"}
              />
            ))}
          </div>
        )}
      </section>
    </motion.div>
  );
}
