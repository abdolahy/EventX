"use client";

import { useEffect, useState } from "react";
import { organizationsApi, type OrganizationProfile } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Building2, Users, ChevronRight, Search, Loader2, CheckCircle, Clock, UserPlus, LogIn } from "lucide-react";
import { Navbar, Footer } from "@/components/landing";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface OrgWithMembership extends OrganizationProfile {
  membershipStatus?: "PENDING" | "APPROVED" | null;
}

export default function OrganizationsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [organizations, setOrganizations] = useState<OrgWithMembership[]>([]);
  const [myMemberships, setMyMemberships] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [joiningOrgId, setJoiningOrgId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      try {
        // Load all approved organizations
        const orgsData = await organizationsApi.listApproved();
        
        // Load my memberships if logged in
        let membershipsMap: Record<string, string> = {};
        if (user) {
          try {
            const memberships = await organizationsApi.getMyMemberships();
            membershipsMap = memberships.reduce((acc, m) => {
              acc[m.organizationId] = m.status;
              return acc;
            }, {} as Record<string, string>);
            setMyMemberships(membershipsMap);
          } catch {
            // Ignore error
          }
        }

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
  }, [user]);

  const handleJoin = async (orgId: string) => {
    if (!user) {
      toast.error("Please log in to join organizations");
      router.push("/login");
      return;
    }

    setJoiningOrgId(orgId);
    try {
      await organizationsApi.requestJoin(orgId);
      toast.success("Join request sent!");
      setMyMemberships((prev) => ({ ...prev, [orgId]: "PENDING" }));
      setOrganizations((prev) =>
        prev.map((org) =>
          org.id === orgId ? { ...org, membershipStatus: "PENDING" } : org
        )
      );
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to send request");
    }
    setJoiningOrgId(null);
  };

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
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 pt-20 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Building2 className="w-5 h-5 text-primary" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight">Organizations</h1>
            </div>
            <p className="text-muted-foreground">
              Discover organizations and join them to access exclusive private events.
            </p>
          </motion.div>

          <div className="relative mb-6">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search organizations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>

          <p className="text-xs text-muted-foreground mb-4">
            {filteredOrgs.length} organization{filteredOrgs.length !== 1 ? "s" : ""} found
          </p>

          {filteredOrgs.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-border rounded-xl">
              <Building2 className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="text-muted-foreground text-sm font-medium">
                {search ? "No organizations match your search" : "No organizations available yet"}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredOrgs.map((org, i) => (
                <motion.div
                  key={org.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.35 }}
                  className="bg-card rounded-xl border border-border p-5 hover:border-primary/20 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-foreground">{org.name}</h3>
                        {org.membershipStatus === "PENDING" && (
                          <Badge variant="outline" className="text-amber-600 text-[10px]">
                            <Clock className="w-3 h-3 mr-1" />
                            Pending
                          </Badge>
                        )}
                        {org.membershipStatus === "APPROVED" && (
                          <Badge variant="outline" className="text-emerald-600 text-[10px]">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Member
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {org.description || "No description"}
                      </p>
                      <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" />
                          {org.memberCount || 0} members
                        </span>
                        <span>Created {new Date(org.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {!user ? (
                        <Button size="sm" variant="outline" onClick={() => router.push("/login")}>
                          <LogIn className="w-4 h-4 mr-1" />
                          Login
                        </Button>
                      ) : org.userId === user.id ? (
                        <Badge variant="secondary" className="text-[10px]">Owner</Badge>
                      ) : org.membershipStatus === "APPROVED" ? (
                        <Button size="sm" variant="outline" disabled>
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Joined
                        </Button>
                      ) : org.membershipStatus === "PENDING" ? (
                        <Button size="sm" variant="outline" disabled>
                          <Clock className="w-4 h-4 mr-1" />
                          Pending
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => handleJoin(org.id)}
                          disabled={joiningOrgId === org.id}
                        >
                          {joiningOrgId === org.id ? (
                            <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                          ) : (
                            <UserPlus className="w-4 h-4 mr-1" />
                          )}
                          Join
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
