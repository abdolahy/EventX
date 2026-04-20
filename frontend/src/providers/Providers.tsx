"use client";

// Top-level client provider tree, mounted once from `app/layout.tsx`.
// Order matters here: ErrorBoundary wraps everything so a render crash
// inside any provider still renders a fallback; react-query sits above
// AuthProvider because the auth context clears the query cache on
// signOut; TooltipProvider is placed last so every route gets shadcn
// tooltips without having to remember to wrap them individually.

import { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { Toaster } from "sonner";
import { ErrorBoundary } from "@/components/system/ErrorBoundary";
import { GlobalRuntimeMonitor } from "@/components/system/GlobalRuntimeMonitor";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        // Don't retry on auth/forbidden/not-found errors
        if (error && "status" in error) {
          const status = (error as { status: number }).status;
          if (status === 401 || status === 403 || status === 404) return false;
        }
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: false,
    },
  },
});

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary>
      <GlobalRuntimeMonitor />
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TooltipProvider>
            {children}
          <Toaster 
            position="top-right" 
            richColors 
            theme="dark"
            toastOptions={{
              style: {
                background: 'rgba(20, 20, 20, 0.95)',
                border: '1px solid rgba(255, 215, 0, 0.2)',
                color: '#fff',
                backdropFilter: 'blur(20px)',
              },
              className: 'glass-card',
            }}
          />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
    </ErrorBoundary>
  );
}
