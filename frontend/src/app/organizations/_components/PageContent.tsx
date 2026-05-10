"use client";

// Public directory of approved organizations.
//
// Lists every org the admin has approved, filterable by search term
// and ordered by name. The signed-in user's memberships are fetched in
// parallel so each row can render a "Requested / Member / Join" badge
// without a second round-trip.

import { useEffect, useState } from "react";
import { organizationsApi, type OrganizationProfile } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useProgressRouter } from "@/hooks/useProgressRouter";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { Navbar, Footer } from "@/components/landing";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import dynamic from "next/dynamic";

const SignupModal = dynamic(() => import("@/components/auth/SignupModal").then((m) => m.SignupModal), { ssr: false });
interface OrgWithMembership extends OrganizationProfile {
  membershipStatus?: "PENDING" | "APPROVED" | null;
}

export function PageContent() {
  const { user, loading: authLoading } = useAuth();
  const router = useProgressRouter();
  const [organizations, setOrganizations] = useState<OrgWithMembership[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showSignup, setShowSignup] = useState(false);

  useEffect(() => {
    // Wait for auth to finish loading before fetching membership status
    if (authLoading) return;

    let cancelled = false;

    const loadData = async () => {
      try {
        const orgsPromise = organizationsApi.listApproved();
        const membershipsPromise = user
          ? organizationsApi.getMyMemberships().catch(() => [])
          : Promise.resolve([]);
        const [orgsData, memberships] = await Promise.all([orgsPromise, membershipsPromise]);
        const membershipsMap = memberships.reduce((acc, m) => {
          acc[m.organizationId] = m.status;
          return acc;
        }, {} as Record<string, string>);

        if (!cancelled) {
          const orgsWithStatus = orgsData.map((org) => ({
            ...org,
            membershipStatus: membershipsMap[org.id] as "PENDING" | "APPROVED" | null,
          }));
          setOrganizations(orgsWithStatus);
        }
      } catch {
        if (!cancelled) setOrganizations([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadData();

    return () => {
      cancelled = true;
    };
  }, [user, authLoading]);

  const filteredOrgs = organizations.filter((org) => {
    const q = search.toLowerCase();
    return (
      !q ||
      org.name.toLowerCase().includes(q) ||
      (org.description || "").toLowerCase().includes(q)
    );
  });

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-bg)] via-[var(--color-bg-soft)]/50 to-[var(--color-surface-soft)]/30" />
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[var(--color-accent)]/10 rounded-full blur-[120px]" />
        <Navbar />
        <div className="relative z-10 pt-24 flex items-center justify-center">
          <iconRegistry.loader className="w-8 h-8 animate-spin text-[var(--color-accent)]" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-bg)] via-[var(--color-bg-soft)]/50 to-[var(--color-surface-soft)]/30" />
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[var(--color-accent)]/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[var(--color-accent-strong)]/10 rounded-full blur-[100px]" />
      
      <Navbar />
      <main className="flex-1 pt-20 pb-16 relative z-10">
        <div className="container mx-auto px-4 max-w-5xl">
          {/* Hero Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-6">
              <iconRegistry.building className="h-4 w-4 text-[var(--color-accent)]" />
              <span className="text-sm text-white/80">Discover Communities</span>
            </div>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 tracking-tight">
              Join Amazing
              <br />
              <span className="gradient-text">Organizations</span>
            </h1>
            <p className="text-xl text-white/60 max-w-2xl mx-auto">
              Connect with communities and access exclusive events
            </p>
          </motion.div>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mb-10">
            <div className="relative">
              <iconRegistry.search className="h-5 w-5 text-white/40 absolute left-4 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Search organizations..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-12 pr-4 bg-white/5 border-white/10 text-white placeholder:text-white/30  h-14 text-lg"
              />
            </div>
          </div>

          <p className="text-sm text-white/60 mb-6 text-center">
            {filteredOrgs.length} organization{filteredOrgs.length !== 1 ? "s" : ""} found
          </p>

          {filteredOrgs.length === 0 ? (
            <div className="text-center py-20 bg-[var(--color-surface)] border border-[var(--color-border)] border border-[var(--color-border)]">
              <iconRegistry.building className="w-16 h-16 mx-auto mb-4 text-white/20" />
              <p className="text-white/60 text-lg font-medium">
                {search ? "No organizations match your search" : "No organizations available yet"}
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {filteredOrgs.map((org, i) => (
                <motion.div
                  key={org.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                  onClick={() => !user ? setShowSignup(true) : router.push(`/organizations/${org.id}`)}
                  className="bg-[var(--color-surface)] border border-[var(--color-border)] border border-[var(--color-border)] p-6 hover:border-[var(--color-accent)]/30 transition-all duration-300 hover:scale-[1.02] cursor-pointer"
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-xl font-bold text-white">{org.name}</h3>
                          {org.membershipStatus === "PENDING" && (
                            <Badge className="bg-[var(--color-accent)]/15 text-[var(--color-accent)] border border-[var(--color-accent)]/30 text-xs">
                              <iconRegistry.clock className="w-3 h-3 mr-1" />
                              Pending
                            </Badge>
                          )}
                          {org.membershipStatus === "APPROVED" && (
                            <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-xs">
                              <iconRegistry.check className="w-3 h-3 mr-1" />
                              Member
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-white/60 line-clamp-2 mb-4">
                          {org.description || "No description"}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-white/50">
                          <span className="flex items-center gap-1.5">
                            <iconRegistry.users className="w-4 h-4 text-[var(--color-accent)]" />
                            {org.memberCount || 0} members
                          </span>
                          <span>Created {new Date(org.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      {!user ? (
                        <Button size="sm" onClick={(e) => { e.stopPropagation(); setShowSignup(true); }} className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold rounded-full">
                          <iconRegistry.userPlus className="w-4 h-4 mr-2" />
                          Join
                        </Button>
                      ) : org.userId === user.id ? (
                        <Badge className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] text-[var(--color-accent-contrast)] border-0">Owner</Badge>
                      ) : org.membershipStatus === "APPROVED" ? (
                        <Button 
                          size="sm" 
                          onClick={(e) => { e.stopPropagation(); router.push(`/organizations/${org.id}`); }}
                          className="bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30 rounded-full"
                        >
                          View
                        </Button>
                      ) : org.membershipStatus === "PENDING" ? (
                        <Badge className="bg-[var(--color-accent)]/15 text-[var(--color-accent)] border border-[var(--color-accent)]/30">
                          <iconRegistry.clock className="w-3 h-3 mr-1" />
                          Pending
                        </Badge>
                      ) : null}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
      {showSignup && <SignupModal onClose={() => setShowSignup(false)} />}
    </div>
  );
}
