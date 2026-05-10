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
                <div className="relative z-10 pt-24 flex items-center justify-center">
          <iconRegistry.loader className="w-8 h-8 animate-spin text-[var(--color-accent)]" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 text-white">
      <main className="pt-20 pb-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <h1 className="text-5xl md:text-6xl font-bold mb-4">Discover Organizations</h1>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">Find and join communities that share your interests and passions.</p>
          </motion.div>

          <div className="max-w-2xl mx-auto mb-10">
            <div className="relative">
              <iconRegistry.search className="h-5 w-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Search for organizations..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              />
            </div>
          </div>

          {filteredOrgs.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-500 text-lg">No organizations found.</p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredOrgs.map((org, i) => (
                <motion.div
                  key={org.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.3 }}
                  onClick={() => !user ? setShowSignup(true) : router.push(`/organizations/${org.id}`)}
                  className="bg-gray-800 rounded-lg p-6 hover:bg-gray-700/50 transition-all duration-300 cursor-pointer"
                >
                  <div className="flex flex-col h-full">
                    <div className="flex-grow">
                      <h3 className="text-xl font-bold text-white mb-2">{org.name}</h3>
                      <p className="text-sm text-gray-400 line-clamp-3 mb-4">
                        {org.description || "No description available."}
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-500 pt-4 border-t border-gray-700">
                      <span className="flex items-center gap-2">
                        <iconRegistry.users className="w-4 h-4" />
                        {org.memberCount || 0} members
                      </span>
                      {org.membershipStatus === "APPROVED" ? (
                        <Badge variant="outline">Member</Badge>
                      ) : org.membershipStatus === "PENDING" ? (
                        <Badge variant="outline">Pending</Badge>
                      ) : (
                        <Button size="sm" variant="default" onClick={(e) => { e.stopPropagation(); !user ? setShowSignup(true) : router.push(`/organizations/${org.id}`) }}>Join</Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
      {showSignup && <SignupModal onClose={() => setShowSignup(false)} />}
    </div>
  );
}
