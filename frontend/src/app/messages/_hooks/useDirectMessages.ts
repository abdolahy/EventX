"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useProgressRouter } from "@/hooks/useProgressRouter";
import { useAuth } from "@/contexts/AuthContext";
import {
  messagesApi,
  reportsApi,
  type DirectConversationSummary,
  type DirectMessage,
  type DirectMessageUser,
} from "@/lib/api";
import { toast } from "sonner";
import { FRIEND_REMOVED_EVENT } from "@/hooks/useFriendships";

export function useDirectMessages() {
  const { user, loading } = useAuth();
  const router = useProgressRouter();

  const [requestedPeerId, setRequestedPeerId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<DirectConversationSummary[]>([]);
  const [activePeerId, setActivePeerId] = useState<string | null>(null);
  const [fallbackPeer, setFallbackPeer] = useState<DirectMessageUser | null>(null);
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [loadingInbox, setLoadingInbox] = useState(true);
  const [loadingConversation, setLoadingConversation] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [reportingMessageIds, setReportingMessageIds] = useState<Record<string, boolean>>({});

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Read ?with= from URL on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    setRequestedPeerId(params.get("userId"));
  }, []);

  // Redirect unauthenticated users
  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  // Load inbox
  useEffect(() => {
    if (loading || !user) return;
    let cancelled = false;

    const loadInbox = async () => {
      setLoadingInbox(true);
      try {
        const inbox = await messagesApi.listInbox(user.id);
        if (cancelled) return;
        // Handle both { data: [] } and [] response formats
        const conversationData = Array.isArray(inbox?.data) ? inbox.data : Array.isArray(inbox) ? inbox : [];
        setConversations(conversationData);
        const initialPeerId = requestedPeerId ?? conversationData[0]?.peer?.id ?? null;
        setActivePeerId(initialPeerId);
      } catch {
        if (!cancelled) {
          setConversations([]);
          setActivePeerId(requestedPeerId ?? null);
        }
      } finally {
        if (!cancelled) setLoadingInbox(false);
      }
    };

    void loadInbox();
    return () => { cancelled = true; };
  }, [user, loading, router, requestedPeerId]);

  // Poll inbox
  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    const refreshInbox = async () => {
      try {
        const inbox = await messagesApi.listInbox(user.id);
        if (!cancelled) {
          // Handle both { data: [] } and [] response formats
          const conversationData = Array.isArray(inbox?.data) ? inbox.data : Array.isArray(inbox) ? inbox : [];
          setConversations(conversationData);
        }
      } catch {
        // Silently fail on poll - user will see data on next full refresh
      }
    };

    const intervalId = window.setInterval(() => void refreshInbox(), 6000);
    return () => { cancelled = true; window.clearInterval(intervalId); };
  }, [user]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleFriendRemoved = (event: Event) => {
      const friendId = (event as CustomEvent<{ friendId?: string }>).detail?.friendId;
      if (!friendId) return;

      setConversations((prev) => prev.filter((conversation) => conversation.peer.id !== friendId));

      if (activePeerId === friendId) {
        setActivePeerId(null);
        setMessages([]);
        setDraft("");
      }
    };

    window.addEventListener(FRIEND_REMOVED_EVENT, handleFriendRemoved);
    return () => window.removeEventListener(FRIEND_REMOVED_EVENT, handleFriendRemoved);
  }, [activePeerId]);

  // Fallback peer is no longer loaded via getPublic API (removed - now uses /public/username)
  // Peer info comes from conversation list or message sender/receiver data
  useEffect(() => {
    if (!activePeerId) { setFallbackPeer(null); return; }
    const existing = conversations.find((c) => c.peer.id === activePeerId);
    if (existing) { setFallbackPeer(null); return; }
    // If peer not in conversation list, we'll get their info from the first message's sender/receiver
    setFallbackPeer(null);
  }, [activePeerId, conversations]);

  // Load + poll conversation
  useEffect(() => {
    if (!user || !activePeerId) { setMessages([]); return; }
    let cancelled = false;

    const loadConversation = async (silent = false) => {
      if (!silent) setLoadingConversation(true);
      try {
        const response = await messagesApi.listConversation({
          userId: user.id,
          otherUserId: activePeerId,
          limit: 150,
        });
        if (!cancelled) setMessages(response.messages ?? []);
      } catch (err: unknown) {
        if (!cancelled && !silent) {
          setMessages([]);
          const msg = err instanceof Error ? err.message : "";
          if (!msg.toLowerCase().includes("friend") && !msg.toLowerCase().includes("not friends")) {
            toast.error(msg || "Failed to load conversation");
          }
        }
      } finally {
        if (!cancelled && !silent) setLoadingConversation(false);
      }
    };

    void loadConversation();
    const intervalId = window.setInterval(() => void loadConversation(true), 2500);
    return () => { cancelled = true; window.clearInterval(intervalId); };
  }, [activePeerId, user]);

  // Auto-scroll (only within the messages container, not the whole page)
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages]);

  const activePeer = useMemo(() => {
    if (!activePeerId) return null;
    const existing = conversations.find((c) => c.peer.id === activePeerId);
    return existing?.peer ?? fallbackPeer;
  }, [activePeerId, conversations, fallbackPeer]);

  const sendMessage = async () => {
    const content = draft.trim();
    if (!user || !activePeerId || !content) return;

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
        const rest = prev.filter((c) => c.peer.id !== peer.id);
        return [summary, ...rest];
      });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to send message");
    } finally {
      setSendingMessage(false);
    }
  };

  const reportMessage = async (messageId: string) => {
    if (!user) { router.push("/login"); return; }
    const reason = window.prompt("Why are you reporting this message?");
    if (!reason || !reason.trim()) return;

    setReportingMessageIds((prev) => ({ ...prev, [messageId]: true }));
    try {
      const report = await reportsApi.reportMessage(messageId, {
        reporterUserId: user.id,
        reason: reason.trim(),
      });
      toast[report.alreadyReported ? "info" : "success"](
        report.alreadyReported ? "You already reported this message" : "Message reported",
      );
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to report message");
    } finally {
      setReportingMessageIds((prev) => ({ ...prev, [messageId]: false }));
    }
  };

  return {
    user,
    loading,
    conversations,
    activePeerId,
    setActivePeerId,
    activePeer,
    messages,
    draft,
    setDraft,
    loadingInbox,
    loadingConversation,
    sendingMessage,
    reportingMessageIds,
    messagesEndRef,
    sendMessage,
    reportMessage,
  };
}
