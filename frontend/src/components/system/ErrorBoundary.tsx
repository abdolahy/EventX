'use client';

import { Component, ReactNode } from 'react';
import { iconRegistry } from '@/design-system/icons/iconRegistry';
import { logError } from '@/lib/logger';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

/**
 * Global Error Boundary.
 *
 * Rendered once at the top of the provider tree so any uncaught render
 * error anywhere in the app falls through to this fallback instead of
 * producing a blank white page. In development we also dump the stack
 * inside a collapsible <details> block; in production only the error
 * message is shown to the user.
 *
 * Class component (not a hook) because React's error boundary contract
 * still requires `componentDidCatch` / `getDerivedStateFromError`.
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: unknown) {
    logError('Error caught by boundary:', error, errorInfo);
    
    // You can log to error reporting service here
    // e.g., Sentry, LogRocket, etc.
  }

  render() {
    if (this.state.hasError) {
      const AlertTriangleIcon = iconRegistry.alertTriangle;

      return (
        <div className="min-h-screen bg-[var(--color-bg)] relative overflow-hidden flex items-center justify-center p-4">
          {/* Background Effects */}
          <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-bg)] via-[#0d1220] to-[#1a0f2e]" />
          <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[var(--color-accent)]/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[var(--color-accent-strong)]/10 rounded-full blur-[100px]" />
          
          {/* Error Card */}
          <div className="relative z-10 bg-[var(--color-surface)] border border-[var(--color-border)] border border-[var(--color-border)] p-8 max-w-md text-center">
            <div className="w-16 h-16 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center mx-auto mb-6">
              <AlertTriangleIcon className="w-8 h-8 text-red-400" />
            </div>
            
            <h2 className="text-2xl font-bold text-white mb-4">
              Something went wrong
            </h2>
            
            <p className="text-white/60 mb-6">
              {this.state.error?.message || 'An unexpected error occurred. Please try again.'}
            </p>
            
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => window.location.reload()}
                className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[#0A0F1C] font-bold rounded-sm px-6 py-3"
              >
                Reload Page
              </button>
              
              <button
                onClick={() => window.location.href = '/'}
                className="border border-white/20 text-white hover:bg-white/10 rounded-sm px-6 py-3"
              >
                Go Home
              </button>
            </div>
            
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="mt-6 text-left">
                <summary className="text-sm text-white/40 cursor-pointer hover:text-white/60">
                  Error Details (Dev Only)
                </summary>
                <pre className="mt-2 text-xs text-white/60 bg-black/20 p-4 rounded-xl overflow-auto max-h-40">
                  {this.state.error.stack}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
