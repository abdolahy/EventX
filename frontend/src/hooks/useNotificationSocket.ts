"use client";

import { useEffect, useRef, useCallback } from "react";
import { io, Socket } from "socket.io-client";

const SOCKET_URL =
  process.env.NEXT_PUBLIC_WS_URL ||
  (typeof window !== "undefined"
    ? `${window.location.protocol}//${window.location.hostname}:4000`
    : "http://localhost:4000");

export type NotificationPayload = {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  metadata?: Record<string, unknown> | null;
  isRead: boolean;
  createdAt: string;
};

export function useNotificationSocket(
  userId: string | undefined,
  onNotification: (notification: NotificationPayload) => void,
) {
  const socketRef = useRef<Socket | null>(null);
  const callbackRef = useRef(onNotification);

  // Keep callback ref up to date without reconnecting
  useEffect(() => {
    callbackRef.current = onNotification;
  }, [onNotification]);

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!userId) {
      disconnect();
      return;
    }

    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("accessToken")
        : null;

    const socket = io(`${SOCKET_URL}/notifications`, {
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionDelay: 2000,
      reconnectionAttempts: 10,
      auth: token ? { token } : undefined,
      extraHeaders: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("register", { userId });
    });

    socket.on("new_notification", (data: NotificationPayload) => {
      callbackRef.current(data);
    });

    socket.on("connect_error", (err) => {
      console.warn("[NotificationSocket] connection error:", err.message);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [userId, disconnect]);

  return { disconnect };
}
