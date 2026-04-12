"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { setTokens, clearTokens } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export default function OAuth42CallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshUser } = useAuth();

  useEffect(() => {
    const authenticate = async () => {
      try {
        const accessToken = searchParams.get("accessToken");
        const refreshToken = searchParams.get("refreshToken");

        if (!accessToken || !refreshToken) {
          toast.error("Authentication failed: missing tokens");
          router.push("/login");
          return;
        }

        // Store tokens
        setTokens(accessToken, refreshToken);

        // Refresh user data
        await refreshUser();

        // Redirect to dashboard
        router.push("/dashboard");
        toast.success("Successfully logged in with 42!");
      } catch (error) {
        console.error("OAuth callback error:", error);
        clearTokens();
        toast.error("Authentication failed");
        router.push("/login");
      }
    };

    authenticate();
  }, [searchParams, router, refreshUser]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-black">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-white mb-4">Authenticating...</h1>
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
      </div>
    </div>
  );
}
