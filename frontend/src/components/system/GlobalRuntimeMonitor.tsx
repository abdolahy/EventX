"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { logError } from "@/lib/logger";

const USER_SAFE_ERROR_MESSAGE =
  "Something went wrong. Please retry, or refresh if the issue persists.";

export function GlobalRuntimeMonitor() {
  useEffect(() => {
    let lastToastAt = 0;

    const notifyUser = () => {
      const now = Date.now();
      if (now - lastToastAt > 5000) {
        lastToastAt = now;
        toast.error(USER_SAFE_ERROR_MESSAGE);
      }
    };

    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;

      // Suppress known API errors (status code responses) — these are handled by components
      if (reason && typeof reason === "object" && "status" in reason && "name" in reason && reason.name === "ApiError") {
        if (process.env.NODE_ENV === "production") {
          event.preventDefault();
        }
        return;
      }

      logError("Unhandled promise rejection:", reason);

      if (process.env.NODE_ENV === "production") {
        event.preventDefault();
      }

      notifyUser();
    };

    const onError = (event: ErrorEvent) => {
      if (/ResizeObserver loop limit exceeded/i.test(event.message)) {
        if (process.env.NODE_ENV === "production") {
          event.preventDefault();
        }
        return;
      }

      logError("Unhandled runtime error:", {
        message: event.message,
        source: event.filename,
        line: event.lineno,
        column: event.colno,
        error: event.error,
      });

      if (process.env.NODE_ENV === "production") {
        event.preventDefault();
      }

      notifyUser();
    };

    window.addEventListener("unhandledrejection", onUnhandledRejection);
    window.addEventListener("error", onError);

    return () => {
      window.removeEventListener("unhandledrejection", onUnhandledRejection);
      window.removeEventListener("error", onError);
    };
  }, []);

  return null;
}
