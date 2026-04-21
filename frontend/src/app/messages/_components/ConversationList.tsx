"use client";

import { Badge } from "@/components/ui/badge";
import { type DirectConversationSummary, type DirectMessageUser } from "@/lib/api";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { getImageUrl } from "@/lib/api/profile";

type Props = {
  conversations: DirectConversationSummary[];
  activePeerId: string | null;
  onSelect: (peerId: string) => void;
  showHeader: boolean;
};

export const formatName = (peer: DirectMessageUser) => {
  if (peer.username?.trim()) return `@${peer.username}`;
  return `${peer.firstName} ${peer.lastName}`.trim();
};

export function ConversationList({ conversations, activePeerId, onSelect, showHeader }: Props) {
  return (
    <>
      {showHeader && (
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-white flex items-center gap-2">
              <iconRegistry.users className="w-4 h-4 text-[var(--color-accent)]" />
              Conversations
            </h2>
            {conversations.length > 0 && (
              <Badge variant="outline" className="border-[var(--color-accent)]/50 text-[var(--color-accent)] text-xs">
                {conversations.length}
              </Badge>
            )}
          </div>
        </div>
      )}

      <div className="max-h-[calc(100vh-280px)] overflow-y-auto">
        {conversations.length === 0 ? (
          <div className="p-8 text-center">
            <div className="h-16 w-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
              <iconRegistry.message className="w-8 h-8 text-white/30" />
            </div>
            <p className="text-sm text-white/50">No conversations yet.</p>
            <p className="text-xs text-white/30 mt-2">
              Start messaging from a user&apos;s profile
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {conversations.map((conversation, i) => (
              <motion.button
                key={conversation.peer.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                type="button"
                className={cn(
                  "w-full text-left p-4 transition-all hover:bg-white/5",
                  activePeerId === conversation.peer.id
                    ? "bg-white/10 border-l-2 border-[var(--color-accent)]"
                    : "border-l-2 border-transparent"
                )}
                onClick={() => onSelect(conversation.peer.id)}
              >
                <div className="flex items-start gap-3">
                  <div className="relative h-10 w-10 rounded-full bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center shrink-0 overflow-hidden">
                    {getImageUrl(conversation.peer.avatarUrl) ? (
                      <Image
                        src={getImageUrl(conversation.peer.avatarUrl)!}
                        alt={`${conversation.peer.firstName} ${conversation.peer.lastName} avatar`}
                        width={40}
                        height={40}
                        unoptimized
                        className="h-full w-full rounded-full object-cover"
                      />
                    ) : (
                      <span className="text-sm font-bold text-[var(--color-accent)]">
                        {conversation.peer.firstName?.[0] || conversation.peer.username?.[0] || "U"}
                      </span>
                    )}

                    {conversation.peer.isOnline ? (
                      <span
                        className="absolute right-0 bottom-0 h-3 w-3 rounded-full bg-emerald-400 border-2 border-[rgba(15,23,42,1)]"
                        title="Online"
                      />
                    ) : null}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {formatName(conversation.peer)}
                      </p>
                      {conversation.peer.isOnline ? (
                        <span className="flex items-center gap-1 shrink-0 text-[10px] font-semibold uppercase tracking-wide text-emerald-400">
                          <span className="h-2 w-2 rounded-full bg-emerald-400" />
                          Online
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs text-white/50 truncate mt-0.5">
                      {conversation.lastMessage?.content ?? ""}
                    </p>
                    {conversation.lastMessage?.createdAt && (
                    <p className="text-[10px] text-white/30 mt-1">
                      {new Date(conversation.lastMessage.createdAt).toLocaleDateString(undefined, {
                        month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
                      })}
                    </p>
                    )}
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
