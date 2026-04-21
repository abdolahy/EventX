"use client";

// Global authentication state.
//
// Exposes the current `user`, a `loading` flag that callers can use to
// avoid flashing logged-out UI during the initial `authApi.me()` check,
// a `signOut` helper that clears tokens and the react-query cache, and
// a convenience `isBanned` boolean derived from the user object.
//
// The provider runs `authApi.me()` exactly once on mount — token refresh
// on expiry is handled transparently inside `lib/api/client.ts`, so we
// don't need a polling effect here.

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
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

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<BackendUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isBanned, setIsBanned] = useState(false);

  const refreshUser = async () => {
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
      setUser(me);
      setIsBanned(me.isBanned || false);
    } catch (err) {
      // Silently handle 401 for logged-out users - this is expected, not an error
      if (err instanceof Error && err.message?.includes("401")) {
        logDebug("[AuthContext] User not authenticated (expected for logged-out visitors)");
      }
      setUser(null);
      setIsBanned(false);
      clearTokens();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const signOut = () => {
    clearTokens();
    setUser(null);
    setIsBanned(false);
    queryClient.clear();
    // Redirect to home page to avoid 404 on protected routes
    window.location.href = "/";
  };

  return (
    <AuthContext.Provider value={{ user, loading, signOut, refreshUser, isBanned }}>
      {children}
    </AuthContext.Provider>
  );
};
