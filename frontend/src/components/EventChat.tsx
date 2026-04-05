"use client";

import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Send, MessageCircle, AlertTriangle } from "lucide-react";

interface ChatMessage {
  id: string;
  eventId: string;
  userId: string;
  username: string;
  content: string;
  createdAt: string;
}

interface EventChatProps {
  eventId: string;
}

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "http://localhost:4000";

export default function EventChat({ eventId }: EventChatProps) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [connected, setConnected] = useState(false);
  const [open, setOpen] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user || !open) return;

    const socket = io(WS_URL, { transports: ["websocket", "polling"] });
    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      socket.emit("join_event", { eventId, userId: user.id });
    });

    socket.on("joined", (data: { room: string }) => {
      console.log("Joined room:", data.room);
    });

    socket.on("chat_history", (history: ChatMessage[]) => {
      setMessages(history);
    });

    socket.on("new_message", (msg: ChatMessage) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on("message_blocked", (data: { reason: string }) => {
      toast.error(`Message blocked: ${data.reason}`);
    });

    socket.on("disconnect", () => {
      setConnected(false);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [user, eventId, open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !socketRef.current || !user) return;

    const username = `${user.firstName} ${user.lastName}`;
    socketRef.current.emit("send_message", {
      eventId,
      userId: user.id,
      username,
      content: input.trim(),
    });
    setInput("");
  };

  if (!user) return null;

  if (!open) {
    return (
      <Button
        onClick={() => setOpen(true)}
        variant="outline"
        className="fixed bottom-6 right-6 gap-2 shadow-lg z-50"
      >
        <MessageCircle className="w-4 h-4" />
        Event Chat
      </Button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-96 max-w-[calc(100vw-2rem)] bg-card border rounded-xl shadow-2xl flex flex-col z-50"
      style={{ height: "28rem" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-4 h-4 text-primary" />
          <span className="font-semibold text-sm">Event Chat</span>
          <span className={`w-2 h-2 rounded-full ${connected ? "bg-green-500" : "bg-red-500"}`} />
        </div>
        <Button variant="ghost" size="sm" onClick={() => setOpen(false)} className="text-xs">
          Close
        </Button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-2">
        {messages.length === 0 && (
          <p className="text-center text-muted-foreground text-xs py-8">
            No messages yet. Say hello!
          </p>
        )}
        {messages.map((msg) => {
          const isMe = msg.userId === user.id;
          return (
            <div key={msg.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
              <span className="text-[10px] text-muted-foreground mb-0.5">
                {isMe ? "You" : msg.username}
              </span>
              <div
                className={`px-3 py-1.5 rounded-lg text-sm max-w-[80%] break-words ${
                  isMe
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground"
                }`}
              >
                {msg.content}
              </div>
              <span className="text-[9px] text-muted-foreground mt-0.5">
                {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
          );
        })}
      </div>

      {/* Moderation notice */}
      <div className="px-3 py-1 flex items-center gap-1 text-[10px] text-muted-foreground border-t bg-muted/30">
        <AlertTriangle className="w-3 h-3" />
        Messages are moderated for inappropriate content
      </div>

      {/* Input */}
      <form onSubmit={sendMessage} className="p-2 border-t flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          className="text-sm h-9"
          disabled={!connected}
        />
        <Button type="submit" size="sm" disabled={!connected || !input.trim()} className="h-9 px-3">
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </div>
  );
}
