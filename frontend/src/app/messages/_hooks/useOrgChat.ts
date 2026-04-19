"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { organizationsApi } from "@/lib/api";
import { toast } from "sonner";
import { logError } from "@/lib/logger";

export interface ChatRoom {
  id: string;
  name: string;
  description: string | null;
  memberCount: number;
  isOwner: boolean;
  membershipId?: string;
  lastMessage?: {
    id: string;
    content: string;
    createdAt: string;
    sender: {
      id: string;
      firstName: string;
      lastName: string;
      username: string | null;
      avatarUrl?: string | null;
      role?: string;
    };
  } | null;
}

export type OrgMessage = {
  id: string;
  content: string;
  createdAt: string;
  username: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    username: string | null;
    avatarUrl?: string | null;
    role?: string;
  };
};

export function useOrgChat(activeTab: "direct" | "org") {
  const { user, loading } = useAuth();

  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [activeOrgId, setActiveOrgId] = useState<string | null>(null);
  const [orgMessages, setOrgMessages] = useState<OrgMessage[]>([]);
  const [loadingConversation, setLoadingConversation] = useState(false);
  const [draft, setDraft] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);

  const orgMessagesEndRef = useRef<HTMLDivElement | null>(null);
  const orgInputRef = useRef<HTMLInputElement | null>(null);

  // Auto-scroll on new messages (only within container, not whole page)
  const prevOrgMessagesLength = useRef(orgMessages.length);
  useEffect(() => {
    if (orgMessages.length > prevOrgMessagesLength.current) {
      orgMessagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    prevOrgMessagesLength.current = orgMessages.length;
  }, [orgMessages]);

  // Load chat rooms
  useEffect(() => {
    if (loading || !user) return;

    const loadChatRooms = async () => {
      try {
        const rooms = await organizationsApi.getMyChatRooms();
        setChatRooms(rooms);
        setActiveOrgId((current) => current ?? rooms[0]?.id ?? null);
      } catch (err: unknown) {
        logError("Failed to load chat rooms:", err);
      }
    };

    void loadChatRooms();
  }, [loading, user]);

  // Load + poll org messages
  useEffect(() => {
    if (!activeOrgId || activeTab !== "org") return;
    let cancelled = false;

    const loadOrgMessages = async (silent = false) => {
      if (!silent) setLoadingConversation(true);
      try {
        const msgs = await organizationsApi.getOrgMessages(activeOrgId);
        if (!cancelled) setOrgMessages(msgs);
      } catch (err: unknown) {
        if (!silent) {
          toast.error(err instanceof Error ? err.message : "Failed to load messages");
        }
      } finally {
        if (!silent) setLoadingConversation(false);
      }
    };

    void loadOrgMessages();
    const intervalId = window.setInterval(() => void loadOrgMessages(true), 2500);
    return () => { cancelled = true; window.clearInterval(intervalId); };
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

  return {
    chatRooms,
    activeOrgId,
    setActiveOrgId,
    activeOrg,
    orgMessages,
    loadingConversation,
    draft,
    setDraft,
    sendingMessage,
    orgMessagesEndRef,
    orgInputRef,
    sendOrgMessage,
  };
}
