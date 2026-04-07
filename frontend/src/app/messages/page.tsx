"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar, Footer } from "@/components/landing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import {
  messagesApi,
  reportsApi,
  usersApi,
  type DirectConversationSummary,
  type DirectMessage,
  type DirectMessageUser,
} from "@/lib/api";
import { toast } from "sonner";
import { ArrowLeft, Flag, Loader2, MessageSquare, Send } from "lucide-react";

export default function MessagesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [requestedPeerId, setRequestedPeerId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<DirectConversationSummary[]>([]);
  const [activePeerId, setActivePeerId] = useState<string | null>(null);
  const [fallbackPeer, setFallbackPeer] = useState<DirectMessageUser | null>(null);
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [loadingInbox, setLoadingInbox] = useState(true);
  const [loadingConversation, setLoadingConversation] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [reportingMessageIds, setReportingMessageIds] = useState<
    Record<string, boolean>
  >({});

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    setRequestedPeerId(params.get("userId"));
  }, []);

  useEffect(() => {
    if (loading) {
      return;
    }

    if (!user) {
      router.push("/login");
      return;
    }

    let cancelled = false;

    const loadInbox = async () => {
      setLoadingInbox(true);
      try {
        const inbox = await messagesApi.listInbox(user.id);
        if (cancelled) {
          return;
        }

        setConversations(inbox.data);

        const initialPeerId = requestedPeerId ?? inbox.data[0]?.peer.id ?? null;
        setActivePeerId(initialPeerId);
      } catch (err: unknown) {
        if (!cancelled) {
          setConversations([]);
          setActivePeerId(requestedPeerId ?? null);
          toast.error(err instanceof Error ? err.message : "Failed to load inbox");
        }
      } finally {
        if (!cancelled) {
          setLoadingInbox(false);
        }
      }
    };

    void loadInbox();

    return () => {
      cancelled = true;
    };
  }, [user, loading, router, requestedPeerId]);

  useEffect(() => {
    if (!user) {
      return;
    }

    let cancelled = false;

    const refreshInbox = async () => {
      try {
        const inbox = await messagesApi.listInbox(user.id);
        if (!cancelled) {
          setConversations(inbox.data);
        }
      } catch {
        // no-op: keep existing inbox list when periodic refresh fails
      }
    };

    const intervalId = window.setInterval(() => {
      void refreshInbox();
    }, 6000);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [user]);

  useEffect(() => {
    if (!activePeerId) {
      setFallbackPeer(null);
      return;
    }

    const existing = conversations.find(
      (conversation) => conversation.peer.id === activePeerId
    );

    if (existing) {
      setFallbackPeer(null);
      return;
    }

    let cancelled = false;

    const loadPeer = async () => {
      try {
        const profile = await usersApi.getPublic(activePeerId);
        if (!cancelled) {
          setFallbackPeer({
            id: profile.id,
            firstName: profile.firstName,
            lastName: profile.lastName,
            username: profile.username,
            avatarUrl: profile.avatarUrl,
          });
        }
      } catch {
        if (!cancelled) {
          setFallbackPeer(null);
        }
      }
    };

    void loadPeer();

    return () => {
      cancelled = true;
    };
  }, [activePeerId, conversations]);

  useEffect(() => {
    if (!user || !activePeerId) {
      setMessages([]);
      return;
    }

    let cancelled = false;

    const loadConversation = async (silent = false) => {
      if (!silent) {
        setLoadingConversation(true);
      }

      try {
        const response = await messagesApi.listConversation({
          userId: user.id,
          otherUserId: activePeerId,
          limit: 150,
        });

        if (!cancelled) {
          setMessages(response.data);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          if (!silent) {
            setMessages([]);
            toast.error(
              err instanceof Error ? err.message : "Failed to load conversation"
            );
          }
        }
      } finally {
        if (!cancelled && !silent) {
          setLoadingConversation(false);
        }
      }
    };

    void loadConversation();
    const intervalId = window.setInterval(() => {
      void loadConversation(true);
    }, 2500);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [activePeerId, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const activePeer = useMemo(() => {
    if (!activePeerId) {
      return null;
    }

    const existing = conversations.find(
      (conversation) => conversation.peer.id === activePeerId
    );

    return existing?.peer ?? fallbackPeer;
  }, [activePeerId, conversations, fallbackPeer]);

  const formatName = (peer: DirectMessageUser) => {
    if (peer.username?.trim()) {
      return `@${peer.username}`;
    }

    return `${peer.firstName} ${peer.lastName}`.trim();
  };

  const sendMessage = async () => {
    const content = draft.trim();
    if (!user || !activePeerId || !content) {
      return;
    }

    setSendingMessage(true);
    try {
      const created = await messagesApi.send({
        senderId: user.id,
        receiverId: activePeerId,
        content,
      });

      setMessages((prev) => [...prev, created]);
      setDraft("");

      const peer = created.senderId === user.id ? created.receiver : created.sender;
      const summary: DirectConversationSummary = {
        peer,
        lastMessage: {
          id: created.id,
          senderId: created.senderId,
          receiverId: created.receiverId,
          content: created.content,
          createdAt: created.createdAt,
        },
      };

      setConversations((prev) => {
        const rest = prev.filter((conversation) => conversation.peer.id !== peer.id);
        return [summary, ...rest];
      });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to send message");
    } finally {
      setSendingMessage(false);
    }
  };

  const reportMessage = async (messageId: string) => {
    if (!user) {
      router.push("/login");
      return;
    }

    const reason = window.prompt("Why are you reporting this message?");
    if (!reason || !reason.trim()) {
      return;
    }

    setReportingMessageIds((prev) => ({ ...prev, [messageId]: true }));
    try {
      const report = await reportsApi.reportMessage(messageId, {
        reporterUserId: user.id,
        reason: reason.trim(),
      });

      if (report.alreadyReported) {
        toast.info("You already reported this message");
      } else {
        toast.success("Message reported");
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to report message");
    } finally {
      setReportingMessageIds((prev) => ({ ...prev, [messageId]: false }));
    }
  };

  if (loading || loadingInbox) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <main className="flex-1 pt-24 flex items-center justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 pt-20 pb-10 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="flex items-center gap-2 mb-4">
            <Button variant="ghost" size="sm" onClick={() => router.back()}>
              <ArrowLeft className="w-4 h-4" /> Back
            </Button>
            <h1 className="text-lg font-semibold flex items-center gap-2">
              <MessageSquare className="w-4 h-4" /> Direct Messages
            </h1>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-4">
            <aside className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="px-3 py-2 border-b border-border text-xs font-medium text-muted-foreground">
                Conversations
              </div>
              <div className="max-h-[60vh] overflow-y-auto">
                {conversations.length === 0 ? (
                  <p className="px-3 py-4 text-sm text-muted-foreground">
                    No conversations yet.
                  </p>
                ) : (
                  conversations.map((conversation) => (
                    <button
                      key={conversation.peer.id}
                      type="button"
                      className={`w-full text-left px-3 py-2 border-b border-border/60 hover:bg-muted/50 transition-colors ${
                        activePeerId === conversation.peer.id ? "bg-muted/60" : ""
                      }`}
                      onClick={() => setActivePeerId(conversation.peer.id)}
                    >
                      <p className="text-sm font-medium truncate">
                        {formatName(conversation.peer)}
                      </p>
                      <p className="text-xs text-muted-foreground truncate mt-0.5">
                        {conversation.lastMessage.content}
                      </p>
                    </button>
                  ))
                )}
              </div>
            </aside>

            <section className="rounded-xl border border-border bg-card flex flex-col min-h-[60vh]">
              {activePeer ? (
                <>
                  <div className="px-4 py-3 border-b border-border flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{formatName(activePeer)}</p>
                      <button
                        type="button"
                        className="text-xs text-muted-foreground hover:underline"
                        onClick={() => router.push(`/users/${activePeer.id}`)}
                      >
                        View profile
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
                    {loadingConversation ? (
                      <div className="py-8 flex items-center justify-center">
                        <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                      </div>
                    ) : messages.length === 0 ? (
                      <p className="text-sm text-muted-foreground py-8 text-center">
                        No messages yet. Start the conversation.
                      </p>
                    ) : (
                      messages.map((message) => {
                        const isMine = user?.id === message.senderId;
                        const reporting = Boolean(reportingMessageIds[message.id]);

                        return (
                          <div
                            key={message.id}
                            className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                          >
                            <div
                              className={`max-w-[80%] rounded-lg px-3 py-2 ${
                                isMine
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted text-foreground"
                              }`}
                            >
                              <p className="text-sm whitespace-pre-wrap break-words">
                                {message.content}
                              </p>
                              <div className="mt-1 flex items-center justify-between gap-2">
                                <span className="text-[10px] opacity-75">
                                  {new Date(message.createdAt).toLocaleString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                    hour: "numeric",
                                    minute: "2-digit",
                                  })}
                                </span>
                                {!isMine && (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-6 px-1.5 text-[10px]"
                                    onClick={() => reportMessage(message.id)}
                                    disabled={reporting}
                                  >
                                    {reporting ? (
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                    ) : (
                                      <Flag className="w-3 h-3" />
                                    )}
                                    Report
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  <div className="px-3 py-2 border-t border-border flex items-center gap-2">
                    <Input
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      placeholder="Write a message..."
                      maxLength={2000}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && !event.shiftKey) {
                          event.preventDefault();
                          void sendMessage();
                        }
                      }}
                    />
                    <Button
                      onClick={() => void sendMessage()}
                      disabled={sendingMessage || draft.trim().length === 0}
                    >
                      {sendingMessage ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center px-4">
                  <p className="text-sm text-muted-foreground text-center">
                    Select a conversation from the left or open a user profile and tap Message.
                  </p>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
