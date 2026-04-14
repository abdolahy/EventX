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

  // Check if user is already a member of any organization
  const isMemberOfAnyOrg = Object.values(myMemberships).some(status => status === "APPROVED");

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-[#0A0F1C] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A0F1C] via-[#0d1220] to-[#1a0f2e]" />
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[#FFD700]/10 rounded-full blur-[120px]" />
        <Navbar />
        <div className="relative z-10 pt-24 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#FFD700]" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0F1C] flex flex-col relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A0F1C] via-[#0d1220] to-[#1a0f2e]" />
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[#FFD700]/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[#FF6B35]/10 rounded-full blur-[100px]" />
      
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
              <Building2 className="h-4 w-4 text-[#FFD700]" />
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
              <Search className="h-5 w-5 text-white/40 absolute left-4 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Search organizations..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-12 pr-4 bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-2xl h-14 text-lg"
              />
            </div>
          </div>

          <p className="text-sm text-white/60 mb-6 text-center">
            {filteredOrgs.length} organization{filteredOrgs.length !== 1 ? "s" : ""} found
          </p>

          {filteredOrgs.length === 0 ? (
            <div className="text-center py-20 glass-card rounded-3xl border border-white/10">
              <Building2 className="w-16 h-16 mx-auto mb-4 text-white/20" />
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
                  onClick={() => router.push(`/organizations/${org.id}`)}
                  className="glass-card rounded-3xl border border-white/10 p-6 hover:border-[#FFD700]/30 transition-all duration-300 hover:scale-[1.02] cursor-pointer"
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-xl font-bold text-white">{org.name}</h3>
                          {org.membershipStatus === "PENDING" && (
                            <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 text-xs">
                              <Clock className="w-3 h-3 mr-1" />
                              Pending
                            </Badge>
                          )}
                          {org.membershipStatus === "APPROVED" && (
                            <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-xs">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Member
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-white/60 line-clamp-2 mb-4">
                          {org.description || "No description"}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-white/50">
                          <span className="flex items-center gap-1.5">
                            <Users className="w-4 h-4 text-[#FFD700]" />
                            {org.memberCount || 0} members
                          </span>
                          <span>Created {new Date(org.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      {!user ? (
                        <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); router.push("/login"); }} className="border-white/20 text-white hover:bg-white/10 rounded-full">
                          <LogIn className="w-4 h-4 mr-2" />
                          Login to Join
                        </Button>
                      ) : org.userId === user.id ? (
                        <Badge className="bg-gradient-to-r from-[#FFD700] to-[#FF6B35] text-[#0A0F1C] border-0">Owner</Badge>
                      ) : org.membershipStatus === "APPROVED" || isMemberOfAnyOrg ? (
                        <Button size="sm" variant="outline" disabled className="border-emerald-500/30 text-emerald-400 rounded-full cursor-default">
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Already Member
                        </Button>
                      ) : org.membershipStatus === "PENDING" ? (
                        <Button size="sm" variant="outline" disabled className="border-amber-500/30 text-amber-400 rounded-full">
                          <Clock className="w-4 h-4 mr-2" />
                          Pending
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          onClick={(e) => { e.stopPropagation(); handleJoin(org.id); }}
                          disabled={joiningOrgId === org.id}
                          className="bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full"
                        >
                          {joiningOrgId === org.id ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          ) : (
                            <UserPlus className="w-4 h-4 mr-2" />
                          )}
                          Join Now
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
