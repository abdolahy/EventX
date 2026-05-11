"use client";

// Post-signup interest picker.
//
// New users are redirected here after signup/first login so they can
// pick interests that seed the recommendation model. The submit call
// flips `user.onboardingCompleted` on the backend — AuthContext then
// stops redirecting to this page on subsequent logins.

import { useEffect, useMemo, useState } from "react";
import { useProgressRouter } from "@/hooks/useProgressRouter";
import { Navbar, Footer } from "@/components/landing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { usersApi, type InterestOption } from "@/lib/api";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { logDebug } from "@/lib/logger";
import { getInterestEmoji } from "@/lib/interests";
import { motion } from "framer-motion";

const MAX_SELECTIONS = 5;
const MIN_SELECTIONS = 3;

export function PageContent() {
  const router = useProgressRouter();
  const { user, loading, refreshUser } = useAuth();

  const [availableInterests, setAvailableInterests] = useState<InterestOption[]>([]);
  const [selectedInterestIds, setSelectedInterestIds] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loadingInterests, setLoadingInterests] = useState(true);
  const [recoveringSession, setRecoveringSession] = useState(false);
  const [saving, setSaving] = useState(false);
  const canContinue =
    selectedInterestIds.length >= MIN_SELECTIONS &&
    selectedInterestIds.length <= MAX_SELECTIONS;

  useEffect(() => {
    if (loading) {
      return;
    }

    if (!user) {
      const hasAccessToken =
        typeof window !== "undefined" && Boolean(localStorage.getItem("accessToken"));

      if (hasAccessToken && !recoveringSession) {
        setRecoveringSession(true);
        void refreshUser().finally(() => {
          setRecoveringSession(false);
        });
        return;
      }

      if (recoveringSession) {
        return;
      }

      router.replace("/login");
      return;
    }

    if (user.onboardingCompleted) {
      logDebug("[OnboardingInterests] User already completed onboarding, redirecting:", {
        onboardingCompleted: user.onboardingCompleted,
        isOrganizer: user.isOrganizer,
      });
      router.replace(user.isOrganizer ? "/dashboard/org" : "/events");
      return;
    }

    let cancelled = false;

    const loadInterests = async () => {
      setLoadingInterests(true);
      try {
        const interests = await usersApi.listInterests();
        if (!cancelled) {
          setAvailableInterests(interests);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          toast.error(err instanceof Error ? err.message : "Failed to load interests");
        }
      } finally {
        if (!cancelled) {
          setLoadingInterests(false);
        }
      }
    };

    void loadInterests();

    return () => {
      cancelled = true;
    };
  }, [loading, recoveringSession, refreshUser, router, user]);

  const filteredInterests = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    if (!normalized) {
      return availableInterests;
    }

    return availableInterests.filter((interest) =>
      interest.name.toLowerCase().includes(normalized),
    );
  }, [availableInterests, searchTerm]);

  const toggleSelection = (interestId: string) => {
    setSelectedInterestIds((current) => {
      if (current.includes(interestId)) {
        return current.filter((id) => id !== interestId);
      }

      if (current.length >= MAX_SELECTIONS) {
        toast.error(`You can select up to ${MAX_SELECTIONS} interests.`);
        return current;
      }

      return [...current, interestId];
    });
  };

  const redirectToDashboard = () => {
    if (!user) {
      router.replace("/login");
      return;
    }

    router.replace(user.isOrganizer ? "/dashboard/org" : "/events");
  };

  const submitInterests = async (interestIds: string[]) => {
    if (!user) {
      return;
    }

    if (interestIds.length < MIN_SELECTIONS || interestIds.length > MAX_SELECTIONS) {
      toast.error(`Please choose between ${MIN_SELECTIONS} and ${MAX_SELECTIONS} interests.`);
      return;
    }

    setSaving(true);
    try {
      await usersApi.updateInterests({ interestIds });
      await refreshUser();
      toast.success("Preferences saved.");
      redirectToDashboard();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save interests");
    } finally {
      setSaving(false);
    }
  };

  if (loading || loadingInterests || recoveringSession) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] flex flex-col">
        <Navbar />
        <main className="flex-1 pt-24 flex items-center justify-center">
          <iconRegistry.loader className="h-5 w-5 animate-spin text-[var(--color-accent)]" />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-bg)] via-[var(--color-bg-soft)] to-[var(--color-surface-soft)]" />
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[var(--color-accent)]/10 blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[var(--color-accent-strong)]/10 blur-[100px]" />

      <Navbar />
      <main className="flex-1 pt-24 pb-28 px-4 relative z-10">
        <div className="container mx-auto max-w-5xl">
          {/* Hero Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] mb-4" style={{ color: '#1a8cff' }}>
              PERSONALIZE YOUR EXPERIENCE
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold text-white mb-6">
              What Are You<br />Interested In?
            </h1>
            <p className="text-xl max-w-2xl mx-auto mb-4" style={{ color: '#8a8fa8' }}>
              Select 3-5 topics that excite you. We&apos;ll use this to recommend
              events you&apos;ll love.
            </p>
            <div className="flex items-center justify-center gap-3">
              <Badge
                className="text-base px-4 py-2 font-semibold"
                style={
                  selectedInterestIds.length >= MIN_SELECTIONS
                    ? { background: '#1a8cff', color: '#fff', border: 'none', borderRadius: 2 }
                    : { background: 'var(--color-surface-soft)', color: '#8a8fa8', border: '1px solid var(--color-border)', borderRadius: 2 }
                }
              >
                {selectedInterestIds.length}/{MAX_SELECTIONS} selected
              </Badge>
              {selectedInterestIds.length >= MIN_SELECTIONS && (
                <span className="text-sm" style={{ color: '#1a8cff' }}>✓ Ready to continue</span>
              )}
            </div>
          </motion.div>

          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="max-w-xl mx-auto mb-10"
          >
            <div className="relative">
              <iconRegistry.search className="h-5 w-5 absolute left-4 top-1/2 -translate-y-1/2" style={{ color: '#8a8fa8' }} />
              <Input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className="pl-12 pr-4 text-white placeholder:text-white/30 h-14 text-lg border-0"
                style={{
                  background: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 2,
                }}
                placeholder="Search interests..."
              />
            </div>
          </motion.div>

          {/* Interests Grid */}
          {filteredInterests.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-lg" style={{ color: '#8a8fa8' }}>No interests found. Try a different search.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-12">
              {filteredInterests.map((interest, i) => {
                const selected = selectedInterestIds.includes(interest.id);
                return (
                  <motion.button
                    key={interest.id}
                    type="button"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    onClick={() => toggleSelection(interest.id)}
                    className="group relative p-6 transition-all duration-300"
                    style={
                      selected
                        ? {
                            background: '#1a8cff',
                            borderRadius: 2,
                            transform: 'scale(1.05)',
                            boxShadow: '0 8px 24px rgba(26,140,255,0.25)',
                          }
                        : {
                            background: 'var(--color-surface)',
                            border: '1px solid var(--color-border)',
                            borderRadius: 2,
                          }
                    }
                  >
                    <div className="flex flex-col items-center gap-3">
                      {selected && (
                        <div className="absolute top-2 right-2">
                          <iconRegistry.check className="h-5 w-5 text-white" />
                        </div>
                      )}
                      <div className={`text-3xl transition-transform group-hover:scale-110 ${selected ? "" : "grayscale"}`}>
                        {getInterestEmoji(interest.name)}
                      </div>
                      <span
                        className="font-semibold text-center"
                        style={{ color: selected ? '#fff' : '#fff' }}
                      >
                        {interest.name}
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          )}

          {!canContinue && (
            <p className="text-center text-sm" style={{ color: '#8a8fa8' }}>
              Pick at least {MIN_SELECTIONS} interests to continue.
            </p>
          )}
        </div>
      </main>

      <div
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 transition-transform duration-300",
          canContinue || saving ? "translate-y-0" : "translate-y-full",
        )}
        style={{ paddingBottom: "max(env(safe-area-inset-bottom), 0px)" }}
      >
        <div className="mx-auto max-w-5xl px-4 pb-4">
          <div
            className="p-3 shadow-xl"
            style={{
              background: 'rgba(17,20,32,0.9)',
              border: '1px solid var(--color-border)',
              borderRadius: 2,
              backdropFilter: 'blur(16px)',
              boxShadow: '0 -4px 30px rgba(0,0,0,0.3)',
            }}
          >
            <Button
              type="button"
              disabled={saving || !canContinue}
              onClick={() => void submitInterests(selectedInterestIds)}
              className="w-full h-12 font-bold text-white disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: '#1a8cff', borderRadius: 2 }}
            >
              {saving ? (
                <>
                  <iconRegistry.loader className="h-5 w-5 animate-spin mr-2" />
                  Saving...
                </>
              ) : (
                <>
                  Continue to Dashboard
                  <iconRegistry.arrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
