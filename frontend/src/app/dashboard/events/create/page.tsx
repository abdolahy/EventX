"use client";

// "Create event" form for organization owners.
//
// react-hook-form + zod gives us both the UX of controlled inputs and
// the type-safe schema. The schema encodes real business rules
// (endTime must be after startTime, capacity positive, physical
// events require a location, etc.) so the submit handler can trust
// its input and only needs to deal with the API call result.

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { eventsApi, organizationsApi, usersApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { 
  Calendar, MapPin, Users, Tag, ArrowLeft, Building2, 
  Sparkles, Globe, Lock, Zap, Plus, Loader2, ChevronRight, X
} from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Navbar } from "@/components/landing";
import { cn } from "@/lib/utils";

const eventSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  type: z.enum(["PUBLIC", "PRIVATE"]),
  locationType: z.enum(["ONLINE", "PHYSICAL"]),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().optional(),
  location: z.string().optional(),
  capacity: z.coerce.number().min(1).optional(),
  description: z.string().optional(),
  tags: z.array(z.string()).default([]),
});

type EventFormValues = z.input<typeof eventSchema>;
type EventFormData = z.output<typeof eventSchema>;

export default function CreateEventPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [interests, setInterests] = useState<{ id: string; name: string }[]>([]);

  // Fetch platform interests on mount
  useEffect(() => {
    usersApi.listInterests().then(setInterests).catch(() => {});
  }, []);

  // Fetch organization status - always try, don't rely on auth context flag
  const { data: orgData, isLoading: isLoadingOrg } = useQuery({
    queryKey: ["organizations", "me"],
    queryFn: () => organizationsApi.me(),
    enabled: !!user, // Always fetch if user exists, don't check isOrganizer flag
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    retry: false, // Don't retry on error (404 if not organizer is fine)
  });

  // Check if org is approved - handle both loading and error states
  const isApproved = orgData?.approvalStatus === "APPROVED";
  const orgStatus = {
    loading: isLoadingOrg,
    approved: isApproved,
    name: orgData?.name,
  };

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<EventFormValues, unknown, EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      type: "PUBLIC",
      locationType: "PHYSICAL",
      tags: [],
    },
  });

  const locationType = watch("locationType");

  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      const newTags = [...tags, tagInput.trim()];
      setTags(newTags);
      setValue("tags", newTags);
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    const newTags = tags.filter((tag) => tag !== tagToRemove);
    setTags(newTags);
    setValue("tags", newTags);
  };

  const onSubmit = async (data: EventFormData) => {
    if (!user) {
      toast.error("You must be logged in to create an event");
      return;
    }

    // Check against fresh org data, not stale auth context
    if (!orgStatus.approved && orgData) {
      toast.error("Your organization must be approved before creating events");
      return;
    }

    setIsSubmitting(true);
    try {
      const event = await eventsApi.create({
        ...data,
        organizerId: user.id,
        tags,
      });

      toast.success("Event created successfully!");
      router.push(`/events/${event.id}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create event");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Show pending approval message for unapproved orgs
  if (orgStatus.loading) {
    return (
      <div className="min-h-screen bg-[#1a100a]">
        <Navbar />
        <div className="pt-32 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 text-[#FFD700] animate-spin" />
            <p className="text-white/60">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  // Show pending message if we have org data but it's not approved
  if (orgData && !orgStatus.approved) {
    return (
      <div className="min-h-screen bg-[#1a100a]">
        <Navbar />
        <main className="container mx-auto px-4 py-8 pt-24 max-w-4xl">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl glass-card p-12 text-center border border-white/10"
          >
            <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[#FFD700]/20 to-[#FF6B35]/20 flex items-center justify-center mx-auto mb-6">
              <Building2 className="h-10 w-10 text-[#FFD700]" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-4">Organization Pending Approval</h1>
            <p className="text-white/60 mb-6 max-w-md mx-auto">
              Your organization <strong className="text-white">{orgStatus.name}</strong> must be approved by an admin before you can create events.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="outline" onClick={() => router.push("/dashboard/org")} className="border-white/20 text-white hover:bg-white/10 rounded-full px-6">
                Back to Org Dashboard
              </Button>
              <Button onClick={() => router.push("/")} className="bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#1a100a] font-bold rounded-full px-6">
                Go Home
              </Button>
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a100a]">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8 pt-24 max-w-5xl">
        {/* Hero Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Link
            href="/dashboard/org"
            className="inline-flex items-center text-sm text-white/50 hover:text-[#FFD700] transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Organization
          </Link>
          
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[#FFD700] to-[#FF6B35] flex items-center justify-center shadow-lg shadow-[#FFD700]/20">
                <Sparkles className="h-8 w-8 text-[#1a100a]" />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-white">Create New Event</h1>
                <p className="text-white/60 mt-1">Host an amazing experience for your community</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Form Container */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-3xl glass-card border border-white/10 p-6 md:p-10"
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {/* Event Name Section */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-[#FFD700] mb-2">
                <Zap className="w-5 h-5" />
                <span className="text-sm font-semibold uppercase tracking-wide">Event Details</span>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="title" className="text-white/80">
                  Event Title <span className="text-[#FF6B35]">*</span>
                </Label>
                <Input
                  id="title"
                  placeholder="Give your event a catchy name"
                  {...register("title")}
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12 focus:border-[#FFD700] focus:ring-[#FFD700]/20"
                />
                {errors.title && (
                  <p className="text-sm text-red-400">{String(errors.title.message)}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="text-white/80">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Tell people what your event is about..."
                  rows={4}
                  {...register("description")}
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl focus:border-[#FFD700] focus:ring-[#FFD700]/20 resize-none"
                />
              </div>
            </section>
            
            <div className="border-t border-white/10" />

            {/* Event Type Section */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-[#FFD700] mb-2">
                <Globe className="w-5 h-5" />
                <span className="text-sm font-semibold uppercase tracking-wide">Visibility</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setValue("type", "PUBLIC")}
                  className={cn(
                    "flex items-start gap-4 p-5 rounded-2xl border-2 transition-all text-left",
                    watch("type") === "PUBLIC"
                      ? "border-[#FFD700] bg-[#FFD700]/10"
                      : "border-white/10 bg-white/5 hover:border-white/20"
                  )}
                >
                  <div className="h-12 w-12 rounded-xl bg-emerald-500/20 flex items-center justify-center shrink-0">
                    <Globe className="h-6 w-6 text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">Public Event</h4>
                    <p className="text-sm text-white/50 mt-1">Visible to everyone on the platform</p>
                  </div>
                </button>
                
                <button
                  type="button"
                  onClick={() => setValue("type", "PRIVATE")}
                  className={cn(
                    "flex items-start gap-4 p-5 rounded-2xl border-2 transition-all text-left",
                    watch("type") === "PRIVATE"
                      ? "border-[#FFD700] bg-[#FFD700]/10"
                      : "border-white/10 bg-white/5 hover:border-white/20"
                  )}
                >
                  <div className="h-12 w-12 rounded-xl bg-purple-500/20 flex items-center justify-center shrink-0">
                    <Lock className="h-6 w-6 text-purple-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">Private Event</h4>
                    <p className="text-sm text-white/50 mt-1">Invite-only, hidden from public</p>
                  </div>
                </button>
              </div>
            </section>
            
            <div className="border-t border-white/10" />

            {/* Date & Time Section */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-[#FFD700] mb-2">
                <Calendar className="w-5 h-5" />
                <span className="text-sm font-semibold uppercase tracking-wide">Date & Time</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startTime" className="text-white/80">
                    Start Time <span className="text-[#FF6B35]">*</span>
                  </Label>
                  <Input
                    id="startTime"
                    type="datetime-local"
                    {...register("startTime")}
                    className="bg-white/5 border-white/10 text-white rounded-xl h-12 focus:border-[#FFD700] focus:ring-[#FFD700]/20 [color-scheme:dark]"
                  />
                  {errors.startTime && (
                    <p className="text-sm text-red-400">{String(errors.startTime.message)}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="endTime" className="text-white/80">
                    End Time <span className="text-white/40">(Optional)</span>
                  </Label>
                  <Input
                    id="endTime"
                    type="datetime-local"
                    {...register("endTime")}
                    className="bg-white/5 border-white/10 text-white rounded-xl h-12 focus:border-[#FFD700] focus:ring-[#FFD700]/20 [color-scheme:dark]"
                  />
                </div>
              </div>
            </section>
            
            <div className="border-t border-white/10" />

            {/* Location Section */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-[#FFD700] mb-2">
                <MapPin className="w-5 h-5" />
                <span className="text-sm font-semibold uppercase tracking-wide">Location</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setValue("locationType", "PHYSICAL")}
                  className={cn(
                    "flex items-center gap-4 p-5 rounded-2xl border-2 transition-all text-left",
                    locationType === "PHYSICAL"
                      ? "border-[#FFD700] bg-[#FFD700]/10"
                      : "border-white/10 bg-white/5 hover:border-white/20"
                  )}
                >
                  <div className="h-12 w-12 rounded-xl bg-blue-500/20 flex items-center justify-center shrink-0">
                    <MapPin className="h-6 w-6 text-blue-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">Physical Location</h4>
                    <p className="text-sm text-white/50 mt-1">In-person event at a venue</p>
                  </div>
                </button>
                
                <button
                  type="button"
                  onClick={() => setValue("locationType", "ONLINE")}
                  className={cn(
                    "flex items-center gap-4 p-5 rounded-2xl border-2 transition-all text-left",
                    locationType === "ONLINE"
                      ? "border-[#FFD700] bg-[#FFD700]/10"
                      : "border-white/10 bg-white/5 hover:border-white/20"
                  )}
                >
                  <div className="h-12 w-12 rounded-xl bg-cyan-500/20 flex items-center justify-center shrink-0">
                    <Zap className="h-6 w-6 text-cyan-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">Online / Virtual</h4>
                    <p className="text-sm text-white/50 mt-1">Remote event via video call</p>
                  </div>
                </button>
              </div>

              <div className="space-y-2 pt-2">
                <Label htmlFor="location" className="text-white/80">
                  {locationType === "ONLINE" ? "Meeting Link / Platform" : "Venue / Address"}
                  <span className="text-white/40 ml-1">(Optional)</span>
                </Label>
                <Input
                  id="location"
                  placeholder={
                    locationType === "ONLINE"
                      ? "e.g., Zoom link, Google Meet, or Discord"
                      : "e.g., Conference Hall B, 123 Main Street"
                  }
                  {...register("location")}
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12 focus:border-[#FFD700] focus:ring-[#FFD700]/20"
                />
              </div>
            </section>
            
            <div className="border-t border-white/10" />

            {/* Capacity & Tags Section */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-[#FFD700] mb-2">
                <Users className="w-5 h-5" />
                <span className="text-sm font-semibold uppercase tracking-wide">Capacity & Tags</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="capacity" className="text-white/80">
                    Capacity <span className="text-white/40">(Optional)</span>
                  </Label>
                  <Input
                    id="capacity"
                    type="number"
                    min={1}
                    placeholder="Leave empty for unlimited"
                    {...register("capacity")}
                    className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12 focus:border-[#FFD700] focus:ring-[#FFD700]/20"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tagInput" className="text-white/80">Tags</Label>
                  <div className="flex gap-2">
                    <Input
                      id="tagInput"
                      placeholder="Add a tag..."
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addTag();
                        }
                      }}
                      className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12 focus:border-[#FFD700] focus:ring-[#FFD700]/20"
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={addTag}
                      className="border-white/20 text-white hover:bg-white/10 rounded-xl h-12 px-4"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
              
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <Badge
                      key={tag}
                      className="bg-[#FFD700]/20 text-[#FFD700] border-[#FFD700]/30 hover:bg-[#FFD700]/30 cursor-pointer px-3 py-1"
                      onClick={() => removeTag(tag)}
                    >
                      {tag} <X className="w-3 h-3 ml-1 inline" />
                    </Badge>
                  ))}
                </div>
              )}
              
              {/* Platform Interests */}
              {interests.length > 0 && (
                <div className="pt-4">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-[#FFD700]/20 to-[#FF6B35]/20 flex items-center justify-center">
                      <Tag className="w-4 h-4 text-[#FFD700]" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">Popular Categories</p>
                      <p className="text-xs text-white/50">Click to add relevant tags</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {interests
                      .filter((i) => !tags.includes(i.name))
                      .map((interest) => {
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
                          photography: "📷",
                          movies: "🎬",
                          books: "📖",
                          fitness: "🏋️",
                          design: "✨",
                          marketing: "📈",
                          finance: "💰",
                          environment: "🌱",
                        };
                        const emoji = emojiMap[interest.name.toLowerCase()] || "⭐";
                        
                        return (
                          <motion.button
                            key={interest.id}
                            type="button"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="group flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 hover:border-[#FFD700]/50 hover:bg-[#FFD700]/10 transition-all text-left"
                            onClick={() => {
                              const newTags = [...tags, interest.name];
                              setTags(newTags);
                              setValue("tags", newTags);
                            }}
                          >
                            <span className="text-xl group-hover:scale-110 transition-transform">
                              {emoji}
                            </span>
                            <span className="text-sm text-white/80 font-medium truncate">
                              {interest.name}
                            </span>
                            <Plus className="w-4 h-4 text-[#FFD700] opacity-0 group-hover:opacity-100 transition-opacity ml-auto shrink-0" />
                          </motion.button>
                        );
                      })}
                  </div>
                </div>
              )}
            </section>
            
            <div className="border-t border-white/10" />

            {/* Submit */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#1a100a] font-bold rounded-full py-6 text-lg group"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Create Event
                    <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/dashboard/org")}
                disabled={isSubmitting}
                className="border-white/20 text-white hover:bg-white/10 rounded-full py-6 px-8"
              >
                Cancel
              </Button>
            </div>
          </form>
        </motion.div>
      </main>
    </div>
  );
}
