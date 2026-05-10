"use client";

import { useProgressRouter } from "@/hooks/useProgressRouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type DirectMessage, type DirectMessageUser } from "@/lib/api";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { cn } from "@/lib/utils";
import { formatName } from "./ConversationList";
import Image from "next/image";
import { getImageUrl } from "@/lib/api/profile";

type Props = {
  peer: DirectMessageUser;
  messages: DirectMessage[];
  loadingConversation: boolean;
  draft: string;
  setDraft: (v: string) => void;
  sendingMessage: boolean;
  onSend: () => void;
  reportingMessageIds: Record<string, boolean>;
  onReport: (messageId: string) => void;
  currentUserId: string | undefined;
  currentUserAvatarUrl?: string | null;
  currentUserFirstName?: string;
  currentUserUsername?: string | null;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
};

export function DirectChatPanel({
  peer,
  messages,
  loadingConversation,
  draft,
  setDraft,
  sendingMessage,
  onSend,
  reportingMessageIds,
  onReport,
  currentUserId,
  currentUserAvatarUrl,
  currentUserFirstName,
  currentUserUsername,
  messagesEndRef,
}: Props) {
  const router = useProgressRouter();

  return (
    <>
      {/* Chat Header */}
      <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center">
            {getImageUrl(peer.avatarUrl) ? (
              <Image
                src={getImageUrl(peer.avatarUrl)!}
                alt={`${peer.firstName} ${peer.lastName} avatar`}
                width={40}
                height={40}
                unoptimized
                className="h-full w-full rounded-full object-cover"
              />
            ) : (
              <span className="text-sm font-bold text-[var(--color-accent)]">
                {peer.firstName?.[0] || peer.username?.[0] || "U"}
              </span>
            )}
          </div>
          <div>
            <p className="font-semibold text-white">{formatName(peer)}</p>
            <button
              type="button"
              className="text-xs text-[var(--color-accent)] hover:underline"
              onClick={() => router.push(`/public/${peer.username}`)}
            >
              View profile
            </button>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="text-white/50 hover:text-white"
          onClick={() => router.push(`/public/${peer.username}`)}
        >
          <iconRegistry.moreVertical className="w-4 h-4" />
        </Button>
      </div>

      {/* Messages */}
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
            <p className="text-xs text-white/30 mt-1">Start the conversation!</p>
          </div>
        ) : (
          messages.map((message, i) => {
            const isMine = currentUserId === message.senderId;
            const isAdmin = message.sender?.role === "SUPER_ADMIN";
            const reporting = Boolean(reportingMessageIds[message.id]);
            const avatarUrl = isMine
              ? message.sender?.avatarUrl ?? currentUserAvatarUrl
              : message.sender?.avatarUrl;
            const avatarInitial =
              (isMine
                ? message.sender?.firstName?.[0] ?? currentUserFirstName?.[0] ?? currentUserUsername?.[0]
                : message.sender?.firstName?.[0] ?? message.sender?.username?.[0]) || "U";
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
                <div className={`flex gap-3 ${isMine ? "flex-row-reverse" : "flex-row"}`}>
                  {/* Avatar */}
                  <div className="shrink-0">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center overflow-hidden ${
                      isAdmin && !isMine
                        ? "bg-gradient-to-br from-yellow-500/30 to-amber-500/30 ring-2 ring-yellow-400/50"
                        : "bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20"
                    }`}>
                      {getImageUrl(avatarUrl) ? (
                        <Image
                          src={getImageUrl(avatarUrl)!}
                          alt={`${isMine ? currentUserFirstName || message.sender?.firstName || 'User' : message.sender?.firstName || 'User'} avatar`}
                          width={32}
                          height={32}
                          unoptimized
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className={`text-xs font-bold ${isAdmin && !isMine ? "text-yellow-400" : "text-[var(--color-accent)]"}`}>
                          {avatarInitial}
                        </span>
                      )}
                    </div>
                  </div>
                  {/* Message Bubble */}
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
                    {isAdmin && !isMine && (
                      <span className="absolute -top-2 -left-2 px-1.5 py-0.5 text-[10px] font-bold bg-yellow-500 text-yellow-950 rounded">
                        ADMIN
                      </span>
                    )}
                    <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <span className={cn("text-[10px]", isMine ? "text-[var(--color-accent-contrast)]/70" : "text-[var(--color-text-muted)]")}>
                        {new Date(message.createdAt).toLocaleString("en-US", {
                          hour: "numeric", minute: "2-digit",
                        })}
                      </span>
                      {!isMine && (
                        <button
                          onClick={() => onReport(message.id)}
                          disabled={reporting}
                          className="text-[10px] text-white/40 hover:text-red-400 transition-colors flex items-center gap-1"
                        >
                          {reporting ? (
                            <iconRegistry.loader className="w-3 h-3 animate-spin" />
                          ) : (
                            <iconRegistry.flag className="w-3 h-3" />
                          )}
                          Report
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="px-6 py-4 border-t border-white/10">
        <div className="flex items-center gap-3">
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Type a message..."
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
