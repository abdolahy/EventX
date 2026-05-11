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
import { useRouter } from "next/navigation";
import { showNavProgress } from "@/lib/showNavProgress";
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
  const router = useRouter();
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
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[var(--color-accent)]/10 blur-[120px]" />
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
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[var(--color-accent)]/10 blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[var(--color-accent-strong)]/10 blur-[100px]" />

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
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] mb-4" style={{ color: '#1a8cff' }}>
              ORGANIZATIONS
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold text-white mb-6">
              Join Amazing<br />Organizations.
            </h1>
            <p className="text-xl max-w-2xl mx-auto" style={{ color: '#8a8fa8' }}>
              Connect with communities and access exclusive events
            </p>
          </motion.div>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mb-10">
            <div className="relative">
              <iconRegistry.search className="h-5 w-5 absolute left-4 top-1/2 -translate-y-1/2" style={{ color: '#8a8fa8' }} />
              <Input
                placeholder="Search organizations..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-12 pr-4 text-white placeholder:text-white/30 h-14 text-lg border-0"
                style={{
                  background: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 2,
                }}
              />
            </div>
          </div>

          <p className="text-sm mb-6 text-center" style={{ color: '#8a8fa8' }}>
            {filteredOrgs.length} organization{filteredOrgs.length !== 1 ? "s" : ""} found
          </p>

          {filteredOrgs.length === 0 ? (
            <div
              className="text-center py-20"
              style={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 2,
              }}
            >
              <iconRegistry.building className="w-16 h-16 mx-auto mb-4" style={{ color: '#8a8fa8' }} />
              <p className="text-lg font-medium" style={{ color: '#8a8fa8' }}>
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
                  transition={{ delay: i * 0.08, duration: 0.4 }}
                  onClick={() => !user ? setShowSignup(true) : (() => { showNavProgress(); router.push(`/organizations/${org.id}`); })()}
                  className="p-6 cursor-pointer transition-all duration-300 hover:scale-[1.02]"
                  style={{
                    background: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 2,
                  }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = '#1a8cff'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--color-border)'; }}
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-xl font-bold text-white">{org.name}</h3>
                          {org.membershipStatus === "PENDING" && (
                            <Badge
                              className="text-xs"
                              style={{
                                background: 'rgba(26,140,255,0.15)',
                                color: '#1a8cff',
                                border: '1px solid rgba(26,140,255,0.3)',
                                borderRadius: 2,
                              }}
                            >
                              <iconRegistry.clock className="w-3 h-3 mr-1" />
                              Pending
                            </Badge>
                          )}
                          {org.membershipStatus === "APPROVED" && (
                            <Badge
                              className="text-xs"
                              style={{
                                background: 'rgba(74,222,128,0.15)',
                                color: '#4ade80',
                                border: '1px solid rgba(74,222,128,0.3)',
                                borderRadius: 2,
                              }}
                            >
                              <iconRegistry.check className="w-3 h-3 mr-1" />
                              Following
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm line-clamp-2 mb-4" style={{ color: '#8a8fa8' }}>
                          {org.description || "No description"}
                        </p>
                        <div className="flex items-center gap-4 text-xs" style={{ color: '#8a8fa8' }}>
                          <span className="flex items-center gap-1.5">
                            <iconRegistry.users className="w-4 h-4" style={{ color: '#1a8cff' }} />
                            {org.memberCount || 0} followers
                          </span>
                          <span>Created {new Date(org.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      {!user ? (
                        <Button
                          size="sm"
                          onClick={(e) => { e.stopPropagation(); setShowSignup(true); }}
                          className="font-bold text-white"
                          style={{ background: '#1a8cff', borderRadius: 2 }}
                        >
                          <iconRegistry.userPlus className="w-4 h-4 mr-2" />
                          Follow
                        </Button>
                      ) : org.userId === user.id ? (
                        <Badge
                          style={{
                            background: '#1a8cff',
                            color: '#fff',
                            border: 'none',
                            borderRadius: 2,
                          }}
                        >
                          Owner
                        </Badge>
                      ) : org.membershipStatus === "APPROVED" ? (
                        <Button
                          size="sm"
                          onClick={(e) => { e.stopPropagation(); showNavProgress(); router.push(`/organizations/${org.id}`); }}
                          className="font-medium"
                          style={{
                            background: 'rgba(74,222,128,0.15)',
                            color: '#4ade80',
                            border: '1px solid rgba(74,222,128,0.3)',
                            borderRadius: 2,
                          }}
                        >
                          View
                        </Button>
                      ) : org.membershipStatus === "PENDING" ? (
                        <Badge
                          style={{
                            background: 'rgba(26,140,255,0.15)',
                            color: '#1a8cff',
                            border: '1px solid rgba(26,140,255,0.3)',
                            borderRadius: 2,
                          }}
                        >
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
