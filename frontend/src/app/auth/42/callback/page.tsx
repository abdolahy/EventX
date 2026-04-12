"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { setTokens, clearTokens } from "@/lib/api";

export default function OAuth42CallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const authenticate = async () => {
      try {
        const accessToken = searchParams.get("accessToken");
        const refreshToken = searchParams.get("refreshToken");

        if (!accessToken || !refreshToken) {
          console.error("Missing tokens");
          router.push("/login");
          return;
        }

        // Store tokens
        setTokens(accessToken, refreshToken);

        // Redirect to dashboard (dashboard will call refreshUser)
        router.push("/dashboard");
      } catch (error) {
        console.error("OAuth callback error:", error);
        clearTokens();
        router.push("/login");
      }
    };

    authenticate();
  }, [searchParams, router]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-black">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-white mb-4">Authenticating...</h1>
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
      </div>
    </div>
  );
}
