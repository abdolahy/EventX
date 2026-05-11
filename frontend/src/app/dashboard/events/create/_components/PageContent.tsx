"use client";

// "Create event" form for organization owners.
//
// react-hook-form + zod gives us controlled inputs and a type-safe
// schema. Form sections are extracted into `_components/*Section.tsx`;
// this file is the thin orchestrator that wires them together and
// handles submit.

import { useEffect, useState } from "react";
import { useProgressRouter } from "@/hooks/useProgressRouter";
import Link from "next/link";
import { showNavProgress } from "@/lib/showNavProgress";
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

import { eventSchema, type EventFormData, type EventFormValues } from "../_schema";
import { EventBasicsSection } from "./EventBasicsSection";
import { EventVisibilitySection } from "./EventVisibilitySection";
import { EventScheduleSection } from "./EventScheduleSection";
import { EventLocationSection } from "./EventLocationSection";
import { EventCapacityTagsSection } from "./EventCapacityTagsSection";

export function PageContent() {
  const router = useProgressRouter();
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
      showNavProgress();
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
            <p className="text-[var(--color-text-muted)]">Loading...</p>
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
            className="inline-flex items-center text-sm text-[#8a8fa8] hover:text-[var(--color-accent)] transition-colors mb-6"
          >
            <iconRegistry.arrowLeft className="w-4 h-4 mr-2" />
            Back to Organization
          </Link>

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div
                style={{ background: '#1a8cff', borderRadius: 2 }}
                className="h-16 w-16 flex items-center justify-center shadow-lg shadow-[var(--color-accent)]/20"
              >
                <iconRegistry.sparkles className="h-8 w-8 text-[var(--color-accent-contrast)]" />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-white">Create New Event</h1>
                <p className="text-[#8a8fa8] mt-1">Host an amazing experience for your community</p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{ border: '1px solid var(--color-border)', background: 'var(--color-surface)', borderRadius: 2 }}
          className="p-6 md:p-10"
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            <EventBasicsSection register={register} errors={errors} />
            <div style={{ borderTop: '1px solid var(--color-border)' }} />

            <EventVisibilitySection
              value={visibility}
              onChange={(v) => setValue("type", v)}
            />
            <div style={{ borderTop: '1px solid var(--color-border)' }} />

            <EventScheduleSection register={register} errors={errors} />
            <div style={{ borderTop: '1px solid var(--color-border)' }} />

            <EventLocationSection
              locationType={locationType}
              onLocationTypeChange={(v) => setValue("locationType", v)}
              register={register}
            />
            <div style={{ borderTop: '1px solid var(--color-border)' }} />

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
            <div style={{ borderTop: '1px solid var(--color-border)' }} />

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button
                type="submit"
                disabled={isSubmitting}
                style={{ background: '#1a8cff', borderRadius: 2 }}
                className="flex-1 font-bold py-6 text-lg text-white group"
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
                onClick={() => router.push("/dashboard/org")}
                disabled={isSubmitting}
                style={{ border: '1px solid rgba(255,255,255,0.15)', borderRadius: 2, background: 'transparent', color: '#8a8fa8' }}
                className="py-6 px-8"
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
