"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { eventsApi, organizationsApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Calendar, Clock, MapPin, Users, Tag, ArrowLeft, Building2 } from "lucide-react";
import Link from "next/link";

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

type EventFormData = z.infer<typeof eventSchema>;

export default function CreateEventPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [suggestedTags, setSuggestedTags] = useState<{ tag: string; count: number }[]>([]);

  // Fetch suggested tags on mount
  useEffect(() => {
    eventsApi.listTags().then(setSuggestedTags).catch(() => {});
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
  } = useForm<any>({
    resolver: zodResolver(eventSchema) as any,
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

  const onSubmit = async (data: any) => {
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
      router.push(`/dashboard/events/${event.id}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create event");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Show pending approval message for unapproved orgs
  if (orgStatus.loading) {
    return (
      <div className="min-h-screen bg-[#0A0F1C] flex items-center justify-center">
        <div className="text-white/60">Loading...</div>
      </div>
    );
  }

  // Show pending message if we have org data but it's not approved
  if (orgData && !orgStatus.approved) {
    return (
      <div className="min-h-screen bg-[#0A0F1C]">
        <div className="container mx-auto px-4 py-8 pt-24 max-w-4xl">
          <div className="rounded-3xl glass-card p-12 text-center">
            <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[#FFD700]/20 to-[#FF6B35]/20 flex items-center justify-center mx-auto mb-6">
              <Building2 className="h-10 w-10 text-[#FFD700]" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-4">Organization Pending Approval</h1>
            <p className="text-white/60 mb-6 max-w-md mx-auto">
              Your organization <strong className="text-white">{orgStatus.name}</strong> must be approved by an admin before you can create events.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="outline" onClick={() => router.push("/dashboard/org")} className="border-white/20 text-white hover:bg-white/10">
                Back to Org Dashboard
              </Button>
              <Button onClick={() => router.push("/")} className="bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold">
                Go Home
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0F1C] container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-6">
        <Link
          href="/dashboard/org"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Dashboard
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Create New Event</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">
                Event Title <span className="text-red-500">*</span>
              </Label>
              <Input
                id="title"
                placeholder="Enter event title"
                {...register("title")}
              />
              {errors.title && (
                <p className="text-sm text-red-500">{String(errors.title.message)}</p>
              )}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe your event..."
                rows={4}
                {...register("description")}
              />
            </div>

            {/* Event Type */}
            <div className="space-y-2">
              <Label htmlFor="type">
                Event Type <span className="text-red-500">*</span>
              </Label>
              <Select
                onValueChange={(value) => setValue("type", value as "PUBLIC" | "PRIVATE")}
                defaultValue="PUBLIC"
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select event type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PUBLIC">Public (Visible to everyone)</SelectItem>
                  <SelectItem value="PRIVATE">Private (Invite only)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startTime">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  Start Time <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="startTime"
                  type="datetime-local"
                  {...register("startTime")}
                />
                {errors.startTime && (
                  <p className="text-sm text-red-500">{String(errors.startTime.message)}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="endTime">
                  <Clock className="w-4 h-4 inline mr-1" />
                  End Time (Optional)
                </Label>
                <Input
                  id="endTime"
                  type="datetime-local"
                  {...register("endTime")}
                />
              </div>
            </div>

            {/* Location */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="locationType">
                  <MapPin className="w-4 h-4 inline mr-1" />
                  Location Type <span className="text-red-500">*</span>
                </Label>
                <Select
                  onValueChange={(value) =>
                    setValue("locationType", value as "ONLINE" | "PHYSICAL")
                  }
                  defaultValue="PHYSICAL"
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select location type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PHYSICAL">Physical Location</SelectItem>
                    <SelectItem value="ONLINE">Online / Virtual</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">
                  {locationType === "ONLINE" ? "Meeting Link / Platform" : "Venue / Address"}
                </Label>
                <Input
                  id="location"
                  placeholder={
                    locationType === "ONLINE"
                      ? "e.g., Zoom link or Google Meet"
                      : "e.g., Room 101, Main Building"
                  }
                  {...register("location")}
                />
              </div>
            </div>

            {/* Capacity */}
            <div className="space-y-2">
              <Label htmlFor="capacity">
                <Users className="w-4 h-4 inline mr-1" />
                Capacity (Optional - leave empty for unlimited)
              </Label>
              <Input
                id="capacity"
                type="number"
                min={1}
                placeholder="Number of attendees"
                {...register("capacity")}
              />
            </div>

            {/* Tags */}
            <div className="space-y-2">
              <Label htmlFor="tags">
                <Tag className="w-4 h-4 inline mr-1" />
                Tags
              </Label>
              <div className="flex gap-2">
                <Input
                  id="tagInput"
                  placeholder="Add a tag (e.g., tech, networking)"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTag();
                    }
                  }}
                />
                <Button type="button" variant="outline" onClick={addTag}>
                  Add
                </Button>
              </div>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="cursor-pointer"
                      onClick={() => removeTag(tag)}
                    >
                      {tag} ×
                    </Badge>
                  ))}
                </div>
              )}
              {suggestedTags.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs text-muted-foreground mb-1.5">Suggested tags (click to add):</p>
                  <div className="flex flex-wrap gap-1.5">
                    {suggestedTags
                      .filter((s) => !tags.includes(s.tag))
                      .map((s) => (
                        <Badge
                          key={s.tag}
                          variant="outline"
                          className="cursor-pointer hover:bg-muted transition-colors text-xs"
                          onClick={() => {
                            const newTags = [...tags, s.tag];
                            setTags(newTags);
                            setValue("tags", newTags);
                          }}
                        >
                          {s.tag}
                          <span className="ml-1 text-muted-foreground">({s.count})</span>
                        </Badge>
                      ))}
                  </div>
                </div>
              )}
            </div>

            {/* Submit */}
            <div className="flex gap-4 pt-4">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="flex-1"
              >
                {isSubmitting ? "Creating..." : "Create Event"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/dashboard/org")}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
