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
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <main className="flex-1 pt-24 flex items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24 pb-16 px-4">
        <div className="container mx-auto max-w-3xl">
          <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-semibold flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-secondary" />
                  Pick Your Interests
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Choose between 3 and 5 interests to continue.
                </p>
              </div>
              <Badge variant={selectedInterestIds.length > 0 ? "default" : "outline"}>
                {selectedInterestIds.length}/{MAX_SELECTIONS} selected
              </Badge>
            </div>

            <div className="mt-5 relative">
              <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className="pl-9"
                placeholder="Search interests"
              />
            </div>

            {filteredInterests.length === 0 ? (
              <p className="mt-5 text-sm text-muted-foreground">No interests found.</p>
            ) : (
              <div className="mt-5 max-h-[22rem] overflow-y-auto rounded-lg border border-border p-3">
                <div className="flex flex-wrap gap-2">
                  {filteredInterests.map((interest) => {
                    const selected = selectedInterestIds.includes(interest.id);
                    return (
                      <Button
                        key={interest.id}
                        type="button"
                        size="sm"
                        variant={selected ? "default" : "outline"}
                        onClick={() => toggleSelection(interest.id)}
                      >
                        {selected && <Check className="h-3.5 w-3.5" />}
                        {interest.name}
                      </Button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <Button
                type="button"
                disabled={saving || selectedInterestIds.length < MIN_SELECTIONS}
                onClick={() => void submitInterests(selectedInterestIds)}
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Continue
              </Button>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
