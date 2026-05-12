"use client";

import { createContext, useContext, useEffect, useState, useRef, useCallback, ReactNode } from "react";
import { authApi, clearTokens, type BackendUser } from "@/lib/api";
import { useQueryClient } from "@tanstack/react-query";
import { logDebug } from "@/lib/logger";

interface AuthContextType {
  user: BackendUser | null;
  loading: boolean;
  signOut: () => void;
  refreshUser: () => Promise<void>;
  isBanned: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  signOut: () => {},
  refreshUser: async () => {},
  isBanned: false,
});

export const useAuth = () => useContext(AuthContext);

const USER_CACHE_KEY = "eventx_user_cache";

function readCachedUser(): BackendUser | null {
  try {
    const raw = localStorage.getItem(USER_CACHE_KEY);
    return raw ? (JSON.parse(raw) as BackendUser) : null;
  } catch {
    return null;
  }
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const queryClient = useQueryClient();
  // SSR-safe defaults — must match what the server renders so hydration
  // doesn't throw. We update them synchronously in the mount effect below.
  const [user, setUser] = useState<BackendUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isBanned, setIsBanned] = useState(false);
  const initialised = useRef(false);

  const refreshUser = useCallback(async () => {
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        setUser(null);
        setIsBanned(false);
        setLoading(false);
        return;
      }
      const me = await authApi.me();
      logDebug("[AuthContext] refreshUser - fetched user:", {
        id: me.id,
        onboardingCompleted: me.onboardingCompleted,
        isOrganizer: me.isOrganizer,
      });
      localStorage.setItem(USER_CACHE_KEY, JSON.stringify(me));
      setUser(me);
      setIsBanned(me.isBanned || false);
    } catch (err) {
      if (err instanceof Error && err.message?.includes("401")) {
        logDebug("[AuthContext] User not authenticated (expected for logged-out visitors)");
      }
      localStorage.removeItem(USER_CACHE_KEY);
      setUser(null);
      setIsBanned(false);
      clearTokens();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialised.current) return;
    initialised.current = true;

    const token = localStorage.getItem("accessToken");

    if (!token) {
      // Guest — resolve immediately without any network call.
      setLoading(false);
      return;
    }

    // Has token: show cached user instantly so the navbar renders right away,
    // then validate in the background (refreshUser sets loading=false when done).
    const cached = readCachedUser();
    if (cached) {
      setUser(cached);
      setIsBanned(cached.isBanned || false);
    }

    void refreshUser();
  }, []);

  const signOut = () => {
    clearTokens();
    localStorage.removeItem(USER_CACHE_KEY);
    setUser(null);
    setIsBanned(false);
    queryClient.clear();
    window.location.href = "/";
  };

  return (
    <AuthContext.Provider value={{ user, loading, signOut, refreshUser, isBanned }}>
      {children}
    </AuthContext.Provider>
  );
};
