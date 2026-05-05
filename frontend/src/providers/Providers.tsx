"use client";

// Top-level client provider tree, mounted once from `app/layout.tsx`.
// Order matters here: ErrorBoundary wraps everything so a render crash
// inside any provider still renders a fallback; react-query sits above
// AuthProvider because the auth context clears the query cache on
// signOut; TooltipProvider is placed last so every route gets shadcn
// tooltips without having to remember to wrap them individually.

import { ReactNode, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { Toaster } from "sonner";
import { ErrorBoundary } from "@/components/system/ErrorBoundary";
import { GlobalRuntimeMonitor } from "@/components/system/GlobalRuntimeMonitor";
import { BannedScreen } from "@/components/auth/BannedScreen";
import NavigationProgress from "@/components/NavigationProgress";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        if (error && "status" in error) {
          const status = (error as { status: number }).status;
          if (status === 401 || status === 403 || status === 404) return false;
        }
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
      // Stale-while-revalidate: show cached data instantly on revisit,
      // refetch in the background. Major perceived-speed win.
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      refetchOnMount: false,
    },
    mutations: {
      retry: false,
    },
  },
});

// Inner component that has access to auth context
function BannedGuard({ children }: { children: ReactNode }) {
  const { isBanned, user, signOut } = useAuth();

  if (isBanned && user) {
    return (
      <BannedScreen
        onSignOut={signOut}
        userName={user.firstName || user.username || "User"}
      />
    );
  }

  return <>{children}</>;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary>
      <Suspense fallback={null}>
        <NavigationProgress />
      </Suspense>
      <GlobalRuntimeMonitor />
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TooltipProvider>
            <BannedGuard>
              {children}
            </BannedGuard>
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
