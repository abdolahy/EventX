"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { getImageUrl } from "@/lib/api/profile";

interface ChatMsg {
  id: string;
  userId: string | null;
  username: string;
  displayName: string;
  role: string | null;
  content: string;
  timestamp: string;
  avatarUrl?: string | null;
}

function getWsBase(): string {
  if (typeof window === "undefined") return "";
  const { protocol, hostname, port } = window.location;
  return `${protocol}//${hostname}${port ? `:${port}` : ""}`;
}

function nameColor(role: string | null, username: string): string {
  if (role === "SUPER_ADMIN") return "#facc15";
  if (role === "ADMIN") return "#60a5fa";
  const palette = ["#60a5fa", "#34d399", "#f472b6", "#a78bfa", "#fb923c", "#38bdf8", "#4ade80", "#f87171"];
  let h = 0;
  for (let i = 0; i < username.length; i++) h = (h * 31 + username.charCodeAt(i)) >>> 0;
  return palette[h % palette.length];
}

function Avatar({ msg }: { msg: ChatMsg }) {
  const src = getImageUrl(msg.avatarUrl ?? null);
  const color = nameColor(msg.role, msg.username);
  const [imgFailed, setImgFailed] = React.useState(false);
  if (src && !imgFailed) {
    return (
      <img src={src} alt={msg.username} className="w-6 h-6 rounded-full object-cover shrink-0 mt-0.5" onError={() => setImgFailed(true)} />
    );
  }
  return (
    <div
      className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5"
      style={{ background: `${color}22`, color }}
    >
      {msg.username[0]?.toUpperCase() ?? "?"}
    </div>
  );
}

export function GlobalChat() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const openRef = useRef(false);
  const unreadRef = useRef(0);
  const userIdRef = useRef<string | null>(null);

  useEffect(() => { openRef.current = open; }, [open]);
  useEffect(() => { userIdRef.current = user?.id ?? null; }, [user?.id]);

  /* toggle from navbar / mobile button */
  useEffect(() => {
    const on = () => setOpen(v => {
      if (!v) { unreadRef.current = 0; window.dispatchEvent(new CustomEvent("globalchat:unread", { detail: 0 })); }
      return !v;
    });
    window.addEventListener("globalchat:toggle", on);
    return () => window.removeEventListener("globalchat:toggle", on);
  }, []);

  /* socket */
  useEffect(() => {
    const base = getWsBase();
    if (!base) return;
    const token = localStorage.getItem("accessToken");
    const sock = io(`${base}/global-chat`, {
      auth: token ? { token } : {},
      transports: ["websocket", "polling"],
      reconnectionAttempts: Infinity,
      reconnectionDelay: 2000,
      reconnectionDelayMax: 30000,
    });
    socketRef.current = sock;
    sock.on("connect", () => {
      setConnected(true);
      const fresh = localStorage.getItem("accessToken");
      if (fresh) (sock as unknown as { auth: Record<string, unknown> }).auth = { token: fresh };
    });
    sock.on("disconnect", () => setConnected(false));
    sock.on("chat:error", ({ message }: { message: string }) => {
      import("sonner").then(({ toast }) => toast.error("Chat: " + message));
    });
    sock.on("chat:history", (h: ChatMsg[]) => {
      setMsgs(h);
      setTimeout(() => bottomRef.current?.scrollIntoView(), 50);
    });
    sock.on("chat:message", (m: ChatMsg) => {
      setMsgs(p => [...p.slice(-199), m]);
      if (!openRef.current) {
        unreadRef.current += 1;
        window.dispatchEvent(new CustomEvent("globalchat:unread", { detail: unreadRef.current }));
      }
    });
    // Server confirmed avatar update — replace avatarUrl in local message history
    sock.on("profile:updated", ({ avatarUrl }: { avatarUrl: string | null }) => {
      const uid = userIdRef.current;
      if (!uid) return;
      setMsgs(prev => prev.map(m => m.userId === uid ? { ...m, avatarUrl } : m));
    });
    return () => { sock.disconnect(); socketRef.current = null; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (open) {
      unreadRef.current = 0;
      window.dispatchEvent(new CustomEvent("globalchat:unread", { detail: 0 }));
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 120);
    }
  }, [open]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

  const send = useCallback(() => {
    const c = input.trim();
    if (!c || !socketRef.current) return;
    socketRef.current.emit("chat:send", { content: c });
    setInput("");
  }, [input]);

  const onKey = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  }, [send]);

  // When the user updates their avatar, notify the server so history messages are updated too
  const prevAvatarRef = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    const avatarUrl = user?.avatarUrl ?? null;
    if (prevAvatarRef.current === undefined) {
      prevAvatarRef.current = avatarUrl;
      return;
    }
    if (prevAvatarRef.current !== avatarUrl && socketRef.current?.connected) {
      socketRef.current.emit("profile:update");
      prevAvatarRef.current = avatarUrl;
    }
  }, [user?.avatarUrl]);

  return (
    <>
      {/* Mobile floating button */}
      <button
        type="button"
        onClick={() => window.dispatchEvent(new CustomEvent("globalchat:toggle"))}
        className="fixed bottom-5 right-4 z-50 md:hidden flex items-center justify-center w-12 h-12 shadow-lg"
        style={{ background: "#1a8cff", borderRadius: 2 }}
        aria-label="Open chat"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        {unreadRef.current > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-[9px] font-bold text-white flex items-center justify-center" style={{ background: "#ef4444" }}>
            {unreadRef.current > 9 ? "9+" : unreadRef.current}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ x: 340 }}
            animate={{ x: 0 }}
            exit={{ x: 340 }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed right-0 z-40 flex flex-col"
            style={{
              top: 64,
              bottom: 0,
              width: "min(340px, 100vw)",
              background: "#0d0f1a",
              borderLeft: "1px solid #1e2235",
            }}
          >
            {/* header */}
            <div className="flex items-center justify-between px-4 py-3 shrink-0" style={{ borderBottom: "1px solid #1e2235" }}>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ background: connected ? "#22c55e" : "#ef4444" }} />
                <span className="text-sm font-bold text-white">Live Chat</span>
                {connected
                  ? <span className="text-xs" style={{ color: "#8a8fa8" }}>everyone</span>
                  : <span className="text-xs animate-pulse" style={{ color: "#ef4444" }}>reconnecting…</span>
                }
              </div>
              <button type="button" onClick={() => setOpen(false)} className="text-white/40 hover:text-white p-1">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* messages */}
            <div className="flex-1 overflow-y-auto px-3 py-2 space-y-2" style={{ overscrollBehavior: "contain" }}>
              {msgs.length === 0 && (
                <p className="text-xs text-center mt-10" style={{ color: "#8a8fa8" }}>No messages yet — say hi!</p>
              )}
              {msgs.map(m => (
                <div key={m.id} className="flex items-start gap-2 text-sm leading-snug break-words">
                  <Avatar msg={m} />
                  <div className="flex-1 min-w-0">
                    <span className="inline-flex items-center gap-1 flex-wrap">
                      {m.role === "SUPER_ADMIN" && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded" style={{ background: "rgba(250,204,21,0.25)", color: "#facc15", border: "1px solid rgba(250,204,21,0.5)" }}>⭐ MOD</span>
                      )}
                      {m.role === "ADMIN" && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded" style={{ background: "rgba(96,165,250,0.2)", color: "#60a5fa", border: "1px solid rgba(96,165,250,0.5)" }}>🛡 ADMIN</span>
                      )}
                      <span className="font-bold" style={{ color: nameColor(m.role, m.username) }}>{m.username}:</span>
                    </span>
                    {" "}<span style={{ color: "#e2e8f0" }}>{m.content}</span>
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            {/* input */}
            <div className="shrink-0 px-3 py-3" style={{ borderTop: "1px solid #1e2235" }}>
              {user ? (
                <div className="flex gap-2 min-w-0">
                  <input
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={onKey}
                    placeholder="Send a message…"
                    maxLength={300}
                    className="flex-1 px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none"
                    style={{ background: "#111420", border: "1px solid #1e2235", borderRadius: 2 }}
                  />
                  <button
                    type="button"
                    onClick={send}
                    disabled={!input.trim()}
                    className="px-4 py-2 text-sm font-bold text-white disabled:opacity-40 transition-opacity shrink-0"
                    style={{ background: "#1a8cff", borderRadius: 2 }}
                  >
                    Chat
                  </button>
                </div>
              ) : (
                <p className="text-xs text-center" style={{ color: "#8a8fa8" }}>Sign in to chat</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
