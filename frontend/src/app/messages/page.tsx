"use client";

// Direct messages (inbox + open conversation) page.
//
// Split view: left pane lists the user's conversations (one entry per
// counterpart); right pane shows the currently-selected thread with
// an input box. Inbox and thread are polled by react-query — there's
// no websocket in this route, we just refresh on an interval while the
// tab is visible. The URL carries the `?with=` counterpart so a
// conversation link is shareable.

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar, Footer } from "@/components/landing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import {
  messagesApi,
  reportsApi,
  usersApi,
  organizationsApi,
  type DirectConversationSummary,
  type DirectMessage,
  type DirectMessageUser,
} from "@/lib/api";
import { toast } from "sonner";
import { 
  ArrowLeft, Flag, Loader2, MessageSquare, Send, 
  Building2, Users, MoreVertical
} from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type ChatRoom = {
  id: string;
  name: string;
  description: string | null;
  memberCount: number;
  isOwner: boolean;
};

type OrgMessage = {
  id: string;
  content: string;
  createdAt: string;
  username: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    username: string | null;
  };
};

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

  // Organization chat state
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [activeOrgId, setActiveOrgId] = useState<string | null>(null);
  const [orgMessages, setOrgMessages] = useState<OrgMessage[]>([]);
  const [activeTab, setActiveTab] = useState<"direct" | "org">("direct");

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const orgMessagesEndRef = useRef<HTMLDivElement | null>(null);
  const orgInputRef = useRef<HTMLInputElement | null>(null);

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

  // Only scroll org chat when new messages arrive (not when typing)
  const prevOrgMessagesLength = useRef(orgMessages.length);
  useEffect(() => {
    if (orgMessages.length > prevOrgMessagesLength.current) {
      orgMessagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
    prevOrgMessagesLength.current = orgMessages.length;
  }, [orgMessages]);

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

  // Organization chat functions
  useEffect(() => {
    if (loading || !user) return;

    const loadChatRooms = async () => {
      try {
        const rooms = await organizationsApi.getMyChatRooms();
        setChatRooms(rooms);
        setActiveOrgId((currentActiveOrgId) => currentActiveOrgId ?? rooms[0]?.id ?? null);
      } catch (err: unknown) {
        console.error("Failed to load chat rooms:", err);
      }
    };

    void loadChatRooms();
  }, [loading, user]);

  useEffect(() => {
    if (!activeOrgId || activeTab !== "org") return;

    let cancelled = false;

    const loadOrgMessages = async (silent = false) => {
      if (!silent) setLoadingConversation(true);
      try {
        const msgs = await organizationsApi.getOrgMessages(activeOrgId);
        if (!cancelled) {
          setOrgMessages(msgs);
        }
      } catch (err: unknown) {
        if (!silent) {
          toast.error(err instanceof Error ? err.message : "Failed to load messages");
        }
      } finally {
        if (!silent) setLoadingConversation(false);
      }
    };

    void loadOrgMessages();
    const intervalId = window.setInterval(() => {
      void loadOrgMessages(true);
    }, 2500);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [activeOrgId, activeTab]);

  const sendOrgMessage = async () => {
    const content = draft.trim();
    if (!user || !activeOrgId || !content) return;

    setSendingMessage(true);
    try {
      const created = await organizationsApi.sendOrgMessage(activeOrgId, content);
      setOrgMessages((prev) => [...prev, created]);
      setDraft("");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to send message");
    } finally {
      setSendingMessage(false);
    }
  };

  const activeOrg = useMemo(() => {
    return chatRooms.find((room) => room.id === activeOrgId) ?? null;
  }, [activeOrgId, chatRooms]);

  if (loading || loadingInbox) {
    return (
      <div className="min-h-screen bg-[#1a100a] flex flex-col">
        <Navbar />
        <main className="flex-1 pt-32 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 text-[#FFD700] animate-spin" />
            <p className="text-white/60">Loading conversations...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a100a] flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-24 pb-10 px-4">
        <div className="container mx-auto max-w-6xl">
          {/* Hero Header */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-[#FFD700] to-[#FF6B35] flex items-center justify-center shadow-lg shadow-[#FFD700]/20">
                  <MessageSquare className="h-7 w-7 text-[#1a100a]" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-white">Messages</h1>
                  <p className="text-white/60 mt-1">
                    {conversations.length} conversation{conversations.length !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
              
              <Button 
                variant="outline" 
                onClick={() => router.back()}
                className="border-white/20 text-white hover:bg-white/10 rounded-full px-6"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </div>
          </motion.div>

          {/* Messages Layout */}
          <div className="grid grid-cols-1 md:grid-cols-[360px_1fr] gap-6">
            {/* Conversations Sidebar */}
            <aside className="rounded-3xl glass-card border border-white/10 overflow-hidden">
              {/* Tab Switcher */}
              {chatRooms.length > 0 && (
                <div className="flex border-b border-white/10">
                  <button
                    type="button"
                    onClick={() => setActiveTab("direct")}
                    className={cn(
                      "flex-1 py-3 text-sm font-medium transition-colors flex items-center justify-center gap-2",
                      activeTab === "direct" 
                        ? "text-[#FFD700] border-b-2 border-[#FFD700] bg-white/5" 
                        : "text-white/50 hover:text-white hover:bg-white/5"
                    )}
                  >
                    <Users className="w-4 h-4" />
                    Direct
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("org")}
                    className={cn(
                      "flex-1 py-3 text-sm font-medium transition-colors flex items-center justify-center gap-2",
                      activeTab === "org" 
                        ? "text-[#FFD700] border-b-2 border-[#FFD700] bg-white/5" 
                        : "text-white/50 hover:text-white hover:bg-white/5"
                    )}
                  >
                    <Building2 className="w-4 h-4" />
                    Organization
                  </button>
                </div>
              )}

              {/* Direct Messages List */}
              {activeTab === "direct" && (
                <>
                  {chatRooms.length === 0 && (
                    <div className="p-4 border-b border-white/10">
                      <div className="flex items-center justify-between">
                        <h2 className="font-semibold text-white flex items-center gap-2">
                          <Users className="w-4 h-4 text-[#FFD700]" />
                          Conversations
                        </h2>
                        {conversations.length > 0 && (
                          <Badge variant="outline" className="border-[#FFD700]/50 text-[#FFD700] text-xs">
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
                          <MessageSquare className="w-8 h-8 text-white/30" />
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
                                ? "bg-white/10 border-l-2 border-[#FFD700]" 
                                : "border-l-2 border-transparent"
                            )}
                            onClick={() => setActivePeerId(conversation.peer.id)}
                          >
                            <div className="flex items-start gap-3">
                              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#FFD700]/20 to-[#FF6B35]/20 flex items-center justify-center shrink-0">
                                <span className="text-sm font-bold text-[#FFD700]">
                                  {conversation.peer.firstName?.[0] || conversation.peer.username?.[0] || "U"}
                                </span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-white truncate">
                                  {formatName(conversation.peer)}
                                </p>
                                <p className="text-xs text-white/50 truncate mt-0.5">
                              {conversation.lastMessage.content}
                            </p>
                            <p className="text-[10px] text-white/30 mt-1">
                              {new Date(conversation.lastMessage.createdAt).toLocaleDateString(undefined, { 
                                month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                              })}
                            </p>
                          </div>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Organization Chat List */}
          {activeTab === "org" && (
            <div className="max-h-[calc(100vh-280px)] overflow-y-auto">
              {chatRooms.length === 0 ? (
                <div className="p-8 text-center">
                  <div className="h-16 w-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                    <Building2 className="w-8 h-8 text-white/30" />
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
                          ? "bg-white/10 border-l-2 border-[#FFD700]" 
                          : "border-l-2 border-transparent"
                      )}
                      onClick={() => setActiveOrgId(room.id)}
                    >
                      <div className="flex items-start gap-3">
                        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#FFD700]/20 to-[#FF6B35]/20 flex items-center justify-center shrink-0">
                          <Building2 className="w-5 h-5 text-[#FFD700]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium text-white truncate">
                              {room.name}
                            </p>
                            {room.isOwner && (
                              <Badge variant="outline" className="text-[10px] border-[#FFD700]/50 text-[#FFD700] px-1 py-0">
                                Owner
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-white/50 truncate mt-0.5">
                            {room.description || "Organization chat room"}
                          </p>
                          <p className="text-[10px] text-white/30 mt-1">
                            {room.memberCount} member{room.memberCount !== 1 ? 's' : ''}
                          </p>
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              )}
            </div>
          )}
            </aside>

            {/* Chat Area */}
            <section className="rounded-3xl glass-card border border-white/10 flex flex-col min-h-[60vh]">
              {activeTab === "org" && activeOrg ? (
                <>
                  {/* Org Chat Header */}
                  <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#FFD700]/20 to-[#FF6B35]/20 flex items-center justify-center">
                        <Building2 className="w-5 h-5 text-[#FFD700]" />
                      </div>
                      <div>
                        <p className="font-semibold text-white">{activeOrg.name}</p>
                        <p className="text-xs text-white/50">
                          {activeOrg.memberCount} member{activeOrg.memberCount !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Org Messages */}
                  <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 min-h-[400px] max-h-[500px]">
                    {loadingConversation ? (
                      <div className="py-12 flex items-center justify-center">
                        <Loader2 className="w-6 h-6 animate-spin text-[#FFD700]" />
                      </div>
                    ) : orgMessages.length === 0 ? (
                      <div className="py-12 text-center">
                        <div className="h-16 w-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                          <MessageSquare className="w-8 h-8 text-white/30" />
                        </div>
                        <p className="text-sm text-white/50">No messages yet.</p>
                        <p className="text-xs text-white/30 mt-1">Be the first to send a message!</p>
                      </div>
                    ) : (
                      orgMessages.map((message, i) => {
                        const isMine = user?.id === message.user.id;
                        const showDate = i === 0 || 
                          new Date(message.createdAt).toDateString() !== 
                          new Date(orgMessages[i-1].createdAt).toDateString();

                        return (
                          <div key={message.id}>
                            {showDate && (
                              <div className="flex justify-center my-4">
                                <span className="text-xs text-white/30 bg-white/5 px-3 py-1 rounded-full">
                                  {new Date(message.createdAt).toLocaleDateString(undefined, { 
                                    weekday: 'long', month: 'short', day: 'numeric' 
                                  })}
                                </span>
                              </div>
                            )}
                            <div className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                              <div
                                className={cn(
                                  "max-w-[75%] rounded-2xl px-4 py-3",
                                  isMine
                                    ? "bg-gradient-to-r from-[#FFD700] to-[#FF6B35] text-[#1a100a]"
                                    : "bg-white/10 text-white"
                                )}
                              >
                                {!isMine && (
                                  <p className="text-xs font-medium text-[#FFD700] mb-1">
                                    {message.user.firstName} {message.user.lastName}
                                  </p>
                                )}
                                <p className="text-sm whitespace-pre-wrap break-words">
                                  {message.content}
                                </p>
                                <div className="mt-1">
                                  <span className={cn(
                                    "text-[10px]",
                                    isMine ? "text-[#1a100a]/70" : "text-white/50"
                                  )}>
                                    {new Date(message.createdAt).toLocaleString("en-US", {
                                      hour: "numeric",
                                      minute: "2-digit",
                                    })}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={orgMessagesEndRef} />
                  </div>

                  {/* Org Input Area */}
                  <div className="px-6 py-4 border-t border-white/10">
                    <div className="flex items-center gap-3">
                      <Input
                        ref={orgInputRef}
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        placeholder="Type a message to your organization..."
                        maxLength={2000}
                        className="flex-1 bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-full h-12 px-5 focus:border-[#FFD700] focus:ring-[#FFD700]/20"
                        onKeyDown={(event) => {
                          if (event.key === "Enter" && !event.shiftKey) {
                            event.preventDefault();
                            void sendOrgMessage();
                          }
                        }}
                      />
                      <Button
                        onClick={() => void sendOrgMessage()}
                        disabled={sendingMessage || draft.trim().length === 0}
                        className="h-12 w-12 rounded-full bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#1a100a] p-0 flex items-center justify-center shrink-0"
                      >
                        {sendingMessage ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <Send className="w-5 h-5" />
                        )}
                      </Button>
                    </div>
                  </div>
                </>
              ) : activePeer ? (
                <>
                  {/* Chat Header */}
                  <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#FFD700]/20 to-[#FF6B35]/20 flex items-center justify-center">
                        <span className="text-sm font-bold text-[#FFD700]">
                          {activePeer.firstName?.[0] || activePeer.username?.[0] || "U"}
                        </span>
                      </div>
                      <div>
                        <p className="font-semibold text-white">{formatName(activePeer)}</p>
                        <button
                          type="button"
                          className="text-xs text-[#FFD700] hover:underline"
                          onClick={() => router.push(`/users/${activePeer.id}`)}
                        >
                          View profile
                        </button>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-white/50 hover:text-white"
                      onClick={() => router.push(`/users/${activePeer.id}`)}
                    >
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 min-h-[400px] max-h-[500px]">
                    {loadingConversation ? (
                      <div className="py-12 flex items-center justify-center">
                        <Loader2 className="w-6 h-6 animate-spin text-[#FFD700]" />
                      </div>
                    ) : messages.length === 0 ? (
                      <div className="py-12 text-center">
                        <div className="h-16 w-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                          <MessageSquare className="w-8 h-8 text-white/30" />
                        </div>
                        <p className="text-sm text-white/50">No messages yet.</p>
                        <p className="text-xs text-white/30 mt-1">Start the conversation!</p>
                      </div>
                    ) : (
                      messages.map((message, i) => {
                        const isMine = user?.id === message.senderId;
                        const reporting = Boolean(reportingMessageIds[message.id]);
                        const showDate = i === 0 || 
                          new Date(message.createdAt).toDateString() !== 
                          new Date(messages[i-1].createdAt).toDateString();

                        return (
                          <div key={message.id}>
                            {showDate && (
                              <div className="flex justify-center my-4">
                                <span className="text-xs text-white/30 bg-white/5 px-3 py-1 rounded-full">
                                  {new Date(message.createdAt).toLocaleDateString(undefined, { 
                                    weekday: 'long', month: 'short', day: 'numeric' 
                                  })}
                                </span>
                              </div>
                            )}
                            <div
                              className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                            >
                              <div
                                className={cn(
                                  "max-w-[75%] rounded-2xl px-4 py-3",
                                  isMine
                                    ? "bg-gradient-to-r from-[#FFD700] to-[#FF6B35] text-[#1a100a]"
                                    : "bg-white/10 text-white"
                                )}
                              >
                                <p className="text-sm whitespace-pre-wrap break-words">
                                  {message.content}
                                </p>
                                <div className="mt-2 flex items-center justify-between gap-3">
                                  <span className={cn(
                                    "text-[10px]",
                                    isMine ? "text-[#1a100a]/70" : "text-white/50"
                                  )}>
                                    {new Date(message.createdAt).toLocaleString("en-US", {
                                      hour: "numeric",
                                      minute: "2-digit",
                                    })}
                                  </span>
                                  {!isMine && (
                                    <button
                                      onClick={() => reportMessage(message.id)}
                                      disabled={reporting}
                                      className="text-[10px] text-white/40 hover:text-red-400 transition-colors flex items-center gap-1"
                                    >
                                      {reporting ? (
                                        <Loader2 className="w-3 h-3 animate-spin" />
                                      ) : (
                                        <Flag className="w-3 h-3" />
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
                        onChange={(event) => setDraft(event.target.value)}
                        placeholder="Type a message..."
                        maxLength={2000}
                        className="flex-1 bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-full h-12 px-5 focus:border-[#FFD700] focus:ring-[#FFD700]/20"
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
                        className="h-12 w-12 rounded-full bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#1a100a] p-0 flex items-center justify-center shrink-0"
                      >
                        {sendingMessage ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <Send className="w-5 h-5" />
                        )}
                      </Button>
                    </div>
                  </div>
                </>
              ) : activeTab === "org" ? (
                <div className="flex-1 flex flex-col items-center justify-center px-4 py-16">
                  <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[#FFD700]/20 to-[#FF6B35]/20 flex items-center justify-center mb-6">
                    <Building2 className="h-10 w-10 text-[#FFD700]" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">Select an organization</h3>
                  <p className="text-sm text-white/50 text-center max-w-sm">
                    Choose an organization from the sidebar to chat with members
                  </p>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center px-4 py-16">
                  <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[#FFD700]/20 to-[#FF6B35]/20 flex items-center justify-center mb-6">
                    <MessageSquare className="h-10 w-10 text-[#FFD700]" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">Select a conversation</h3>
                  <p className="text-sm text-white/50 text-center max-w-sm">
                    Choose a conversation from the sidebar or visit a user&apos;s profile to start messaging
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
