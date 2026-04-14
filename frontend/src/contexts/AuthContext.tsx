"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { authApi, clearTokens, type BackendUser } from "@/lib/api";
import { useQueryClient } from "@tanstack/react-query";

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
      setUser(me);
      setIsBanned(me.isBanned || false);
    } catch {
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
  };

  return (
    <AuthContext.Provider value={{ user, loading, signOut, refreshUser, isBanned }}>
      {children}
    </AuthContext.Provider>
  );
};
