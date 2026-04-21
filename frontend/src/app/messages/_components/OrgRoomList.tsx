"use client";

import { Badge } from "@/components/ui/badge";
import type { ChatRoom } from "../_hooks/useOrgChat";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type Props = {
  chatRooms: ChatRoom[];
  activeOrgId: string | null;
  onSelect: (orgId: string) => void;
};

export function OrgRoomList({ chatRooms, activeOrgId, onSelect }: Props) {
  return (
    <div className="max-h-[calc(100vh-280px)] overflow-y-auto">
      {chatRooms.length === 0 ? (
        <div className="p-8 text-center">
          <div className="h-16 w-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
            <iconRegistry.building className="w-8 h-8 text-white/30" />
          </div>
          <p className="text-sm text-white/50">No organization chat rooms.</p>
          <p className="text-xs text-white/30 mt-2">
            Join an organization to chat with members
          </p>
        </div>
      ) : (
        <div className="divide-y divide-white/5">
          {chatRooms.map((room, i) => (
            <motion.button
              key={room.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              type="button"
              className={cn(
                "w-full text-left p-4 transition-all hover:bg-white/5",
                activeOrgId === room.id
                  ? "bg-white/10 border-l-2 border-[var(--color-accent)]"
                  : "border-l-2 border-transparent"
              )}
              onClick={() => onSelect(room.id)}
            >
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center shrink-0">
                  <iconRegistry.building className="w-5 h-5 text-[var(--color-accent)]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-white truncate">{room.name}</p>
                    {room.isOwner && (
                      <Badge variant="outline" className="text-[10px] border-[var(--color-accent)]/50 text-[var(--color-accent)] px-1 py-0">
                        Owner
                      </Badge>
                    )}
                  </div>
                  {room.lastMessage ? (
                    <>
                      <p className="text-xs text-white/50 truncate mt-0.5 flex items-center gap-1">
                        <span className="text-[var(--color-accent)]">
                          {room.lastMessage.sender?.username
                            ? `@${room.lastMessage.sender.username}`
                            : `${room.lastMessage.sender?.firstName ?? ""} ${room.lastMessage.sender?.lastName ?? ""}`.trim() || "User"}:
                        </span>
                        {room.lastMessage.content}
                      </p>
                      <p className="text-[10px] text-white/30 mt-1">
                        {new Date(room.lastMessage.createdAt).toLocaleDateString(undefined, {
                          month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
                        })}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-xs text-white/50 truncate mt-0.5">
                        {room.description || "Organization chat room"}
                      </p>
                      <p className="text-[10px] text-white/30 mt-1">
                        {room.memberCount} member{room.memberCount !== 1 ? "s" : ""}
                      </p>
                    </>
                  )}
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
}
