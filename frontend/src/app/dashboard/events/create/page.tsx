"use client";

// "Create event" form for organization owners.
//
// react-hook-form + zod gives us controlled inputs and a type-safe
// schema. Form sections are extracted into `_components/*Section.tsx`;
// this file is the thin orchestrator that wires them together and
// handles submit.

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { iconRegistry } from "@/design-system/icons/iconRegistry";

import { useAuth } from "@/contexts/AuthContext";
import { eventsApi, organizationsApi, usersApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/landing";

import { eventSchema, type EventFormData, type EventFormValues } from "./_schema";
import { EventBasicsSection } from "./_components/EventBasicsSection";
import { EventVisibilitySection } from "./_components/EventVisibilitySection";
import { EventScheduleSection } from "./_components/EventScheduleSection";
import { EventLocationSection } from "./_components/EventLocationSection";
import { EventCapacityTagsSection } from "./_components/EventCapacityTagsSection";

export default function CreateEventPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [interests, setInterests] = useState<{ id: string; name: string }[]>([]);

  useEffect(() => {
    usersApi.listInterests().then(setInterests).catch(() => {});
  }, []);

  // Gate on organization membership — 404 from the API is a valid "not an organizer" signal.
  const { isLoading: isLoadingOrg } = useQuery({
    queryKey: ["organizations", "me"],
    queryFn: () => organizationsApi.me(),
    enabled: Boolean(user),
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    retry: false,
  });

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
  const visibility = watch("type");

  const addTag = () => {
    const trimmed = tagInput.trim();
    if (!trimmed || tags.includes(trimmed)) return;
    const next = [...tags, trimmed];
    setTags(next);
    setValue("tags", next);
    setTagInput("");
  };

  const removeTag = (tagToRemove: string) => {
    const next = tags.filter((t) => t !== tagToRemove);
    setTags(next);
    setValue("tags", next);
  };

  const addInterestTag = (name: string) => {
    const next = [...tags, name];
    setTags(next);
    setValue("tags", next);
  };

  const onSubmit = async (data: EventFormData) => {
    if (!user) {
      toast.error("You must be logged in to create an event");
      return;
    }
    setIsSubmitting(true);
    try {
      const event = await eventsApi.create({ ...data, organizerId: user.id, tags });
      toast.success("Event created successfully!");
      router.push(`/events/${event.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create event");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingOrg) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)]">
        <Navbar />
        <div className="pt-32 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <iconRegistry.loader className="w-10 h-10 text-[var(--color-accent)] animate-spin" />
            <p className="text-white/60">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      <Navbar />

      <main className="container mx-auto px-4 py-8 pt-24 max-w-5xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <Link
            href="/dashboard/org"
            className="inline-flex items-center text-sm text-white/50 hover:text-[var(--color-accent)] transition-colors mb-6"
          >
            <iconRegistry.arrowLeft className="w-4 h-4 mr-2" />
            Back to Organization
          </Link>

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-strong)] flex items-center justify-center shadow-lg shadow-[var(--color-accent)]/20">
                <iconRegistry.sparkles className="h-8 w-8 text-[var(--color-accent-contrast)]" />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-white">Create New Event</h1>
                <p className="text-white/60 mt-1">Host an amazing experience for your community</p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-3xl glass-card border border-white/10 p-6 md:p-10"
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            <EventBasicsSection register={register} errors={errors} />
            <div className="border-t border-white/10" />

            <EventVisibilitySection
              value={visibility}
              onChange={(v) => setValue("type", v)}
            />
            <div className="border-t border-white/10" />

            <EventScheduleSection register={register} errors={errors} />
            <div className="border-t border-white/10" />

            <EventLocationSection
              locationType={locationType}
              onLocationTypeChange={(v) => setValue("locationType", v)}
              register={register}
            />
            <div className="border-t border-white/10" />

            <EventCapacityTagsSection
              register={register}
              tags={tags}
              tagInput={tagInput}
              setTagInput={setTagInput}
              onAddTag={addTag}
              onRemoveTag={removeTag}
              interests={interests}
              onAddInterestTag={addInterestTag}
            />
            <div className="border-t border-white/10" />

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold rounded-full py-6 text-lg group"
              >
                {isSubmitting ? (
                  <>
                    <iconRegistry.loader className="w-5 h-5 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <iconRegistry.sparkles className="w-5 h-5 mr-2" />
                    Create Event
                    <iconRegistry.chevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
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
