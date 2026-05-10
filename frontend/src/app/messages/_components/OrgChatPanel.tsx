"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ChatRoom, OrgMessage } from "../_hooks/useOrgChat";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { cn } from "@/lib/utils";
import { getImageUrl } from "@/lib/api/profile";

type Props = {
  org: ChatRoom;
  messages: OrgMessage[];
  loadingConversation: boolean;
  draft: string;
  setDraft: (v: string) => void;
  sendingMessage: boolean;
  onSend: () => void;
  currentUserId: string | undefined;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
  inputRef: React.RefObject<HTMLInputElement | null>;
};

export function OrgChatPanel({
  org,
  messages,
  loadingConversation,
  draft,
  setDraft,
  sendingMessage,
  onSend,
  currentUserId,
  messagesEndRef,
  inputRef,
}: Props) {
  return (
    <>
      {/* Org Chat Header */}
      <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center">
            <iconRegistry.building className="w-5 h-5 text-[var(--color-accent)]" />
          </div>
          <div>
            <p className="font-semibold text-white">{org.name}</p>
            <p className="text-xs text-white/50">
              {org.memberCount} member{org.memberCount !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
      </div>

      {/* Org Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 min-h-[400px] max-h-[500px]">
        {loadingConversation ? (
          <div className="py-12 flex items-center justify-center">
            <iconRegistry.loader className="w-6 h-6 animate-spin text-[var(--color-accent)]" />
          </div>
        ) : messages.length === 0 ? (
          <div className="py-12 text-center">
            <div className="h-16 w-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
              <iconRegistry.message className="w-8 h-8 text-white/30" />
            </div>
            <p className="text-sm text-white/50">No messages yet.</p>
            <p className="text-xs text-white/30 mt-1">Be the first to send a message!</p>
          </div>
        ) : (
          messages.map((message, i) => {
            const isMine = currentUserId === message.user.id;
            const isAdmin = message.user.role === "SUPER_ADMIN";
            const showDate =
              i === 0 ||
              new Date(message.createdAt).toDateString() !==
                new Date(messages[i - 1].createdAt).toDateString();

            return (
              <div key={message.id}>
                {showDate && (
                  <div className="flex justify-center my-4">
                    <span className="text-xs text-white/30 bg-white/5 px-3 py-1 rounded-full">
                      {new Date(message.createdAt).toLocaleDateString(undefined, {
                        weekday: "long", month: "short", day: "numeric",
                      })}
                    </span>
                  </div>
                )}
                <div className={`flex gap-2 ${isMine ? "justify-end" : "justify-start"}`}>
                  {!isMine && (
                    <div className={`shrink-0 h-8 w-8 rounded-full overflow-hidden flex items-center justify-center ${
                      isAdmin
                        ? "bg-gradient-to-br from-yellow-500/30 to-amber-500/30 ring-2 ring-yellow-400/50"
                        : "bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20"
                    }`}>
                      {getImageUrl(message.user.avatarUrl) ? (
                        <Image
                          src={getImageUrl(message.user.avatarUrl)!}
                          alt={`${message.user.firstName} avatar`}
                          width={32}
                          height={32}
                          unoptimized
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className={`text-xs font-bold ${isAdmin ? "text-yellow-400" : "text-[var(--color-accent)]"}`}>
                          {message.user.firstName?.[0] || "U"}
                        </span>
                      )}
                    </div>
                  )}
                  <div
                    className={cn(
                      "max-w-[75%]  px-4 py-3 relative",
                      isMine
                        ? "bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] text-[var(--color-accent-contrast)]"
                        : isAdmin
                          ? "bg-yellow-500/20 text-white border border-yellow-400/30 shadow-[0_0_15px_rgba(250,204,21,0.15)]"
                          : "bg-white/10 text-white"
                    )}
                  >
                    {!isMine && isAdmin && (
                      <span className="absolute -top-2 -left-2 px-1.5 py-0.5 text-[10px] font-bold bg-yellow-500 text-yellow-950 rounded">
                        ADMIN
                      </span>
                    )}
                    {!isMine && (
                      <p className={`text-xs font-medium mb-1 ${isAdmin ? "text-yellow-400" : "text-[var(--color-accent)]"}`}>
                        {message.user.firstName} {message.user.lastName}
                      </p>
                    )}
                    <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                    <div className="mt-1">
                      <span className={cn("text-[10px]", isMine ? "text-[var(--color-accent-contrast)]/70" : "text-[var(--color-text-muted)]")}>
                        {new Date(message.createdAt).toLocaleString("en-US", {
                          hour: "numeric", minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Org Input Area */}
      <div className="px-6 py-4 border-t border-white/10">
        <div className="flex items-center gap-3">
          <Input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Type a message to your organization..."
            maxLength={2000}
            className="flex-1 bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-sm h-12 px-5 focus:border-[var(--color-accent)] focus:ring-[var(--color-accent)]/20"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void onSend();
              }
            }}
          />
          <Button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              void onSend();
            }}
            disabled={sendingMessage || draft.trim().length === 0}
            className="h-12 w-12 rounded-full bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] p-0 flex items-center justify-center shrink-0"
          >
            {sendingMessage ? (
              <iconRegistry.loader className="w-5 h-5 animate-spin" />
            ) : (
              <iconRegistry.send className="w-5 h-5" />
            )}
          </Button>
        </div>
      </div>
    </>
  );
}
