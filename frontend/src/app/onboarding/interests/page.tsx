"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar, Footer } from "@/components/landing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { usersApi, type InterestOption } from "@/lib/api";
import { toast } from "sonner";
import { Check, Loader2, Search, Sparkles } from "lucide-react";

const MAX_SELECTIONS = 5;
const MIN_SELECTIONS = 3;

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
      router.replace(user.isOrganizer ? "/dashboard/org" : "/dashboard");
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

    router.replace(user.isOrganizer ? "/dashboard/org" : "/dashboard");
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
      <div className="min-h-screen bg-[#0A0F1C] flex flex-col">
        <Navbar />
        <main className="flex-1 pt-24 flex items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-[#FFD700]" />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0F1C] flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24 pb-16 px-4">
        <div className="container mx-auto max-w-3xl">
          <section className="rounded-3xl glass-card p-8 md:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-3xl font-bold text-white flex items-center gap-2">
                  <Sparkles className="h-6 w-6 text-[#FFD700]" />
                  Pick Your Interests
                </h1>
                <p className="text-sm text-white/60 mt-2">
                  Choose between 3 and 5 interests to personalize your experience.
                </p>
              </div>
              <Badge 
                className={selectedInterestIds.length > 0 
                  ? "bg-gradient-to-r from-[#FFD700] to-[#FF6B35] text-[#0A0F1C] border-0" 
                  : "bg-white/5 text-white/60 border-white/10"}
              >
                {selectedInterestIds.length}/{MAX_SELECTIONS} selected
              </Badge>
            </div>

            <div className="mt-6 relative">
              <Search className="h-4 w-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className="pl-9 bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12"
                placeholder="Search interests"
              />
            </div>

            {filteredInterests.length === 0 ? (
              <p className="mt-6 text-sm text-white/60">No interests found.</p>
            ) : (
              <div className="mt-6 max-h-[22rem] overflow-y-auto rounded-xl border border-white/10 bg-white/5 p-4">
                <div className="flex flex-wrap gap-2">
                  {filteredInterests.map((interest) => {
                    const selected = selectedInterestIds.includes(interest.id);
                    return (
                      <Button
                        key={interest.id}
                        type="button"
                        size="sm"
                        className={selected 
                          ? "bg-gradient-to-r from-[#FFD700] to-[#FF6B35] text-[#0A0F1C] hover:opacity-90 border-0 rounded-full" 
                          : "bg-white/5 text-white border-white/10 hover:bg-white/10 rounded-full"}
                        onClick={() => toggleSelection(interest.id)}
                      >
                        {selected && <Check className="h-3.5 w-3.5 mr-1" />}
                        {interest.name}
                      </Button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-8 flex flex-wrap justify-end gap-3">
              <Button
                type="button"
                disabled={saving || selectedInterestIds.length < MIN_SELECTIONS}
                onClick={() => void submitInterests(selectedInterestIds)}
                className="bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full px-8 disabled:opacity-50"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Continue to Dashboard
              </Button>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
