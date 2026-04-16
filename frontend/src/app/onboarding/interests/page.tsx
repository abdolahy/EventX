"use client";

// Post-signup interest picker.
//
// New users are redirected here after signup/first login so they can
// pick interests that seed the recommendation model. The submit call
// flips `user.onboardingCompleted` on the backend — AuthContext then
// stops redirecting to this page on subsequent logins.

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar, Footer } from "@/components/landing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { usersApi, type InterestOption } from "@/lib/api";
import { toast } from "sonner";
import { Check, Loader2, Search, Sparkles, ArrowRight } from "lucide-react";

const MAX_SELECTIONS = 5;
const MIN_SELECTIONS = 3;

const getInterestEmoji = (name: string): string => {
  const emojiMap: Record<string, string> = {
    technology: "💻",
    sports: "⚽",
    music: "🎵",
    art: "🎨",
    science: "🔬",
    business: "💼",
    health: "💪",
    travel: "✈️",
    food: "🍕",
    gaming: "🎮",
    education: "📚",
    fashion: "👗",
  };
  return emojiMap[name.toLowerCase()] || "⭐";
};

export default function OnboardingInterestsPage() {
  const router = useRouter();
  const { user, loading, refreshUser } = useAuth();

  const [availableInterests, setAvailableInterests] = useState<InterestOption[]>([]);
  const [selectedInterestIds, setSelectedInterestIds] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loadingInterests, setLoadingInterests] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (loading) {
      return;
    }

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.onboardingCompleted) {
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
  }, [loading, router, user]);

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

  if (loading || loadingInterests) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] flex flex-col">
        <Navbar />
        <main className="flex-1 pt-24 flex items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-[var(--color-accent)]" />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-bg)] via-[#0d1220] to-[#1a0f2e]" />
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[var(--color-accent)]/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[var(--color-accent-strong)]/10 rounded-full blur-[100px]" />
      
      <Navbar />
      <main className="flex-1 pt-24 pb-16 px-4 relative z-10">
        <div className="container mx-auto max-w-5xl">
          {/* Hero Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-6">
              <Sparkles className="h-4 w-4 text-[var(--color-accent)] animate-pulse" />
              <span className="text-sm text-white/80">Personalize Your Experience</span>
            </div>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 tracking-tight">
              What Are You
              <br />
              <span className="gradient-text">Interested In?</span>
            </h1>
            <p className="text-xl text-white/60 max-w-2xl mx-auto mb-4">
              Select 3-5 topics that excite you. We&apos;ll use this to recommend
              events you&apos;ll love.
            </p>
            <div className="flex items-center justify-center gap-3">
              <Badge 
                className={selectedInterestIds.length >= MIN_SELECTIONS
                  ? "bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] text-[var(--color-accent-contrast)] border-0 text-base px-4 py-2" 
                  : "bg-white/5 text-white/60 border-white/10 text-base px-4 py-2"}
              >
                {selectedInterestIds.length}/{MAX_SELECTIONS} selected
              </Badge>
              {selectedInterestIds.length >= MIN_SELECTIONS && (
                <span className="text-sm text-[var(--color-accent)]">✓ Ready to continue</span>
              )}
            </div>
          </div>

          {/* Search Bar */}
          <div className="max-w-xl mx-auto mb-10">
            <div className="relative">
              <Search className="h-5 w-5 text-white/40 absolute left-4 top-1/2 -translate-y-1/2" />
              <Input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className="pl-12 pr-4 bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-2xl h-14 text-lg"
                placeholder="Search interests..."
              />
            </div>
          </div>

          {/* Interests Grid */}
          {filteredInterests.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-lg text-white/60">No interests found. Try a different search.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-12">
              {filteredInterests.map((interest) => {
                const selected = selectedInterestIds.includes(interest.id);
                return (
                  <button
                    key={interest.id}
                    type="button"
                    onClick={() => toggleSelection(interest.id)}
                    className={`group relative p-6 rounded-2xl transition-all duration-300 ${
                      selected
                        ? "bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-strong)] scale-105 shadow-lg shadow-[var(--color-accent)]/20"
                        : "bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20"
                    }`}
                  >
                    <div className="flex flex-col items-center gap-3">
                      {selected && (
                        <div className="absolute top-2 right-2">
                          <Check className="h-5 w-5 text-[var(--color-accent-contrast)]" />
                        </div>
                      )}
                      <div className={`text-3xl transition-transform group-hover:scale-110 ${selected ? "" : "grayscale"}`}>
                        {getInterestEmoji(interest.name)}
                      </div>
                      <span className={`font-semibold text-center ${
                        selected ? "text-[var(--color-accent-contrast)]" : "text-white"
                      }`}>
                        {interest.name}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Continue Button */}
          <div className="flex justify-center">
            <Button
              type="button"
              disabled={saving || selectedInterestIds.length < MIN_SELECTIONS}
              onClick={() => void submitInterests(selectedInterestIds)}
              className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold rounded-full px-12 py-6 text-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-[var(--color-accent)]/20"
            >
              {saving ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                  Saving...
                </>
              ) : (
                <>
                  Continue to Dashboard
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
