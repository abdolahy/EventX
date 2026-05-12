"use client";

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
import { Navbar } from "@/components/landing";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { getInterestEmoji } from "@/lib/interests";

import { eventSchema, type EventFormData, type EventFormValues } from "../_schema";
import { EventCoverUploader } from "./EventCoverUploader";

// ── small helpers ────────────────────────────────────────────────────────────

function SectionHeader({ icon: Icon, label, color = "#1a8cff" }: { icon: React.ElementType; label: string; color?: string }) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <div className="h-8 w-8 flex items-center justify-center shrink-0" style={{ background: `${color}18`, borderRadius: 2 }}>
        <Icon className="w-4 h-4" style={{ color }} />
      </div>
      <span className="text-[11px] font-bold uppercase tracking-[0.25em]" style={{ color }}>{label}</span>
    </div>
  );
}

function FieldCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn("p-6 md:p-7", className)}
      style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 2 }}
    >
      {children}
    </div>
  );
}

function SelectionPill({
  icon: Icon,
  label,
  sublabel,
  selected,
  onClick,
  accentColor = "#1a8cff",
}: {
  icon: React.ElementType;
  label: string;
  sublabel: string;
  selected: boolean;
  onClick: () => void;
  accentColor?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative flex items-start gap-3 p-4 text-left transition-all w-full"
      style={
        selected
          ? { border: `2px solid ${accentColor}`, background: `${accentColor}12`, borderRadius: 2 }
          : { border: '2px solid var(--color-border)', background: 'rgba(13,15,26,0.5)', borderRadius: 2 }
      }
    >
      {selected && (
        <span
          className="absolute top-2 right-2 h-5 w-5 flex items-center justify-center"
          style={{ background: accentColor, borderRadius: 2 }}
        >
          <iconRegistry.check className="h-3 w-3 text-white" />
        </span>
      )}
      <div
        className="h-9 w-9 flex items-center justify-center shrink-0 mt-0.5"
        style={{ background: `${accentColor}18`, borderRadius: 2 }}
      >
        <Icon className="h-4 w-4" style={{ color: accentColor }} />
      </div>
      <div>
        <p className="font-semibold text-sm" style={{ color: selected ? accentColor : '#fff' }}>{label}</p>
        <p className="text-xs mt-0.5" style={{ color: '#8a8fa8' }}>{sublabel}</p>
      </div>
    </button>
  );
}

function inputStyle(): React.CSSProperties {
  return { background: 'rgba(13,15,26,0.8)', border: '1px solid #1e2235', borderRadius: 2 };
}

// ── preview panel ────────────────────────────────────────────────────────────

function PreviewPanel({
  title,
  description,
  startTime,
  locationType,
  location,
  type,
  tags,
  imageUrl,
}: {
  title: string;
  description: string;
  startTime: string;
  locationType: string;
  location: string;
  type: string;
  tags: string[];
  imageUrl: string | undefined;
}) {
  const hasTitle = title.trim().length > 0;
  const formatted = startTime ? new Date(startTime).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }) : null;

  return (
    <div className="sticky top-28 space-y-4">
      <p className="text-[11px] font-bold uppercase tracking-[0.25em]" style={{ color: '#8a8fa8' }}>Live Preview</p>

      {/* Event card preview */}
      <div style={{ border: '1px solid var(--color-border)', background: 'var(--color-surface)', borderRadius: 2, overflow: 'hidden' }}>
        {/* Cover */}
        <div className="relative h-36 overflow-hidden" style={{ background: 'linear-gradient(135deg, #0d1a2e 0%, #0a1628 100%)' }}>
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl} alt="" className="w-full h-full object-cover opacity-80" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <iconRegistry.image className="w-8 h-8 opacity-20 text-white" />
            </div>
          )}
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(17,20,32,0.85) 0%, transparent 60%)' }} />
          <div className="absolute top-3 right-3">
            <span
              className="text-[10px] font-bold uppercase tracking-widest px-2 py-1"
              style={{
                background: type === "PRIVATE" ? 'rgba(139,92,246,0.25)' : 'rgba(26,140,255,0.25)',
                color: type === "PRIVATE" ? '#a78bfa' : '#60a5fa',
                borderRadius: 2,
                border: `1px solid ${type === "PRIVATE" ? 'rgba(139,92,246,0.4)' : 'rgba(26,140,255,0.4)'}`,
              }}
            >
              {type === "PRIVATE" ? "Private" : "Public"}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          <h3 className="font-bold text-white leading-snug line-clamp-2" style={{ fontSize: 15 }}>
            {hasTitle ? title : <span style={{ color: '#3a3f55' }}>Event title will appear here</span>}
          </h3>

          {description && (
            <p className="text-xs leading-relaxed line-clamp-2" style={{ color: '#8a8fa8' }}>{description}</p>
          )}

          <div className="space-y-1.5">
            {formatted && (
              <div className="flex items-center gap-2">
                <iconRegistry.calendar className="w-3.5 h-3.5 shrink-0" style={{ color: '#1a8cff' }} />
                <span className="text-xs" style={{ color: '#8a8fa8' }}>{formatted}</span>
              </div>
            )}
            {(location || locationType) && (
              <div className="flex items-center gap-2">
                <iconRegistry.mapPin className="w-3.5 h-3.5 shrink-0" style={{ color: '#1a8cff' }} />
                <span className="text-xs truncate" style={{ color: '#8a8fa8' }}>
                  {location || (locationType === "ONLINE" ? "Online event" : "Physical venue")}
                </span>
              </div>
            )}
          </div>

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-1">
              {tags.slice(0, 3).map((t) => (
                <span
                  key={t}
                  className="text-[10px] font-medium px-2 py-0.5"
                  style={{ background: 'rgba(26,140,255,0.12)', color: '#60a5fa', borderRadius: 2, border: '1px solid rgba(26,140,255,0.2)' }}
                >
                  {t}
                </span>
              ))}
              {tags.length > 3 && (
                <span className="text-[10px] px-2 py-0.5" style={{ color: '#8a8fa8' }}>+{tags.length - 3}</span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Tips */}
      <div className="space-y-2 pt-1">
        {[
          { icon: iconRegistry.image, text: "Add a cover image to get 3× more clicks" },
          { icon: iconRegistry.tag, text: "Tags help attendees discover your event" },
          { icon: iconRegistry.users, text: "Set a capacity to build exclusivity" },
        ].map(({ icon: Icon, text }, i) => (
          <div key={i} className="flex items-start gap-2.5">
            <Icon className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: '#1a8cff' }} />
            <p className="text-xs leading-relaxed" style={{ color: '#8a8fa8' }}>{text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── main component ───────────────────────────────────────────────────────────

export function PageContent() {
  const router = useProgressRouter();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [coverImage, setCoverImage] = useState<string | undefined>();
  const [interests, setInterests] = useState<{ id: string; name: string }[]>([]);

  useEffect(() => {
    usersApi.listInterests().then(setInterests).catch(() => {});
  }, []);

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
    defaultValues: { type: "PUBLIC", locationType: "PHYSICAL", tags: [] },
  });

  const locationType = watch("locationType");
  const visibility = watch("type");
  const titleVal = watch("title") ?? "";
  const descVal = watch("description") ?? "";
  const startTimeVal = watch("startTime") ?? "";
  const locationVal = watch("location") ?? "";

  const addTag = () => {
    const t = tagInput.trim();
    if (!t || tags.includes(t)) return;
    const next = [...tags, t];
    setTags(next);
    setValue("tags", next);
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    const next = tags.filter((t) => t !== tag);
    setTags(next);
    setValue("tags", next);
  };

  const addInterestTag = (name: string) => {
    if (tags.includes(name)) return;
    const next = [...tags, name];
    setTags(next);
    setValue("tags", next);
  };

  const onSubmit = async (data: EventFormData) => {
    if (!user) { toast.error("You must be logged in"); return; }
    setIsSubmitting(true);
    try {
      const event = await eventsApi.create({ ...data, organizerId: user.id, tags, imageUrl: coverImage });
      toast.success("Event created!");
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
          <iconRegistry.loader className="w-8 h-8 animate-spin" style={{ color: '#1a8cff' }} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--color-bg)' }}>
      <Navbar />

      {/* Page hero bar */}
      <div
        className="relative pt-16 overflow-hidden"
        style={{ background: 'linear-gradient(180deg, rgba(26,140,255,0.07) 0%, transparent 100%)', borderBottom: '1px solid var(--color-border)' }}
      >
        <div className="container mx-auto px-4 max-w-6xl py-8">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                href="/dashboard/org"
                className="h-9 w-9 flex items-center justify-center transition-colors hover:text-white"
                style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 2, color: '#8a8fa8' }}
              >
                <iconRegistry.arrowLeft className="w-4 h-4" />
              </Link>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.25em] mb-1" style={{ color: '#1a8cff' }}>Organization Dashboard</p>
                <h1 className="text-2xl md:text-3xl font-bold text-white">Create New Event</h1>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-2 text-xs" style={{ color: '#8a8fa8' }}>
              <iconRegistry.sparkles className="w-4 h-4" style={{ color: '#1a8cff' }} />
              <span>Fill in the details below</span>
            </div>
          </motion.div>
        </div>
      </div>

      <main className="container mx-auto px-4 max-w-6xl py-8">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">

            {/* ── LEFT: form sections ─────────────────────────────────── */}
            <div className="space-y-4">

              {/* Cover image */}
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }}>
                <FieldCard>
                  <SectionHeader icon={iconRegistry.image} label="Event Cover" />
                  <EventCoverUploader value={coverImage} onChange={setCoverImage} />
                </FieldCard>
              </motion.div>

              {/* Basics */}
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
                <FieldCard>
                  <SectionHeader icon={iconRegistry.sparkles} label="Event Details" />
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="title" className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#8a8fa8' }}>
                        Title <span style={{ color: '#ef4444' }}>*</span>
                      </Label>
                      <Input
                        id="title"
                        placeholder="Give your event a catchy name"
                        {...register("title")}
                        className="h-12 text-white placeholder:text-[#3a3f55] text-base"
                        style={inputStyle()}
                      />
                      {errors.title && <p className="text-xs text-red-400">{String(errors.title.message)}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description" className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#8a8fa8' }}>
                        Description
                      </Label>
                      <Textarea
                        id="description"
                        placeholder="Tell people what your event is about, who it's for, and what they'll experience..."
                        rows={5}
                        {...register("description")}
                        className="text-white placeholder:text-[#3a3f55] resize-none leading-relaxed"
                        style={inputStyle()}
                      />
                    </div>
                  </div>
                </FieldCard>
              </motion.div>

              {/* Visibility + Location row */}
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Visibility */}
                  <FieldCard>
                    <SectionHeader icon={iconRegistry.globe} label="Visibility" />
                    <div className="space-y-2">
                      <SelectionPill
                        icon={iconRegistry.globe}
                        label="Public"
                        sublabel="Visible to everyone"
                        selected={visibility === "PUBLIC"}
                        onClick={() => setValue("type", "PUBLIC")}
                        accentColor="#10b981"
                      />
                      <SelectionPill
                        icon={iconRegistry.lock}
                        label="Private"
                        sublabel="Invite-only"
                        selected={visibility === "PRIVATE"}
                        onClick={() => setValue("type", "PRIVATE")}
                        accentColor="#8b5cf6"
                      />
                    </div>
                  </FieldCard>

                  {/* Location type */}
                  <FieldCard>
                    <SectionHeader icon={iconRegistry.mapPin} label="Format" />
                    <div className="space-y-2">
                      <SelectionPill
                        icon={iconRegistry.mapPin}
                        label="In-person"
                        sublabel="Physical venue"
                        selected={locationType === "PHYSICAL"}
                        onClick={() => setValue("locationType", "PHYSICAL")}
                        accentColor="#f59e0b"
                      />
                      <SelectionPill
                        icon={iconRegistry.sparkles}
                        label="Online"
                        sublabel="Virtual / remote"
                        selected={locationType === "ONLINE"}
                        onClick={() => setValue("locationType", "ONLINE")}
                        accentColor="#06b6d4"
                      />
                    </div>
                  </FieldCard>
                </div>
              </motion.div>

              {/* Schedule */}
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                <FieldCard>
                  <SectionHeader icon={iconRegistry.calendar} label="Date & Time" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="startTime" className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#8a8fa8' }}>
                        Start <span style={{ color: '#ef4444' }}>*</span>
                      </Label>
                      <Input
                        id="startTime"
                        type="datetime-local"
                        {...register("startTime")}
                        className="h-12 text-white [color-scheme:dark]"
                        style={inputStyle()}
                      />
                      {errors.startTime && <p className="text-xs text-red-400">{String(errors.startTime.message)}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="endTime" className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#8a8fa8' }}>
                        End <span style={{ color: '#3a3f55' }}>(Optional)</span>
                      </Label>
                      <Input
                        id="endTime"
                        type="datetime-local"
                        {...register("endTime")}
                        className="h-12 text-white [color-scheme:dark]"
                        style={inputStyle()}
                      />
                      {errors.endTime && <p className="text-xs text-red-400">{String(errors.endTime.message)}</p>}
                    </div>
                  </div>
                </FieldCard>
              </motion.div>

              {/* Venue / link */}
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <FieldCard>
                  <SectionHeader icon={locationType === "ONLINE" ? iconRegistry.sparkles : iconRegistry.mapPin} label={locationType === "ONLINE" ? "Meeting Link" : "Venue"} />
                  <div className="space-y-2">
                    <Label htmlFor="location" className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#8a8fa8' }}>
                      {locationType === "ONLINE" ? "Meeting URL or Platform" : "Address or Venue Name"}
                      <span className="ml-2 normal-case font-normal" style={{ color: '#3a3f55' }}>(Optional)</span>
                    </Label>
                    <Input
                      id="location"
                      placeholder={
                        locationType === "ONLINE"
                          ? "https://zoom.us/j/... or Google Meet, Discord…"
                          : "e.g., Convention Center Hall A, 42 Innovation Ave"
                      }
                      {...register("location")}
                      className="h-12 text-white placeholder:text-[#3a3f55]"
                      style={inputStyle()}
                    />
                  </div>
                </FieldCard>
              </motion.div>

              {/* Capacity & Tags */}
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
                <FieldCard>
                  <SectionHeader icon={iconRegistry.users} label="Capacity & Tags" />
                  <div className="space-y-5">
                    {/* Capacity */}
                    <div className="space-y-2">
                      <Label htmlFor="capacity" className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#8a8fa8' }}>
                        Max Attendees <span className="normal-case font-normal" style={{ color: '#3a3f55' }}>(leave empty for unlimited)</span>
                      </Label>
                      <Input
                        id="capacity"
                        type="number"
                        min={1}
                        placeholder="e.g., 200"
                        {...register("capacity")}
                        className="h-12 text-white placeholder:text-[#3a3f55] max-w-xs"
                        style={inputStyle()}
                      />
                    </div>

                    {/* Tag input */}
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#8a8fa8' }}>Tags</Label>
                      <div className="flex gap-2">
                        <Input
                          id="tagInput"
                          placeholder="Add a tag and press Enter"
                          value={tagInput}
                          onChange={(e) => setTagInput(e.target.value)}
                          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }}
                          className="h-11 text-white placeholder:text-[#3a3f55]"
                          style={inputStyle()}
                        />
                        <button
                          type="button"
                          onClick={addTag}
                          className="h-11 px-4 flex items-center gap-1.5 text-sm font-semibold text-white transition-colors hover:brightness-110 shrink-0"
                          style={{ background: '#1a8cff', borderRadius: 2 }}
                        >
                          <iconRegistry.plus className="w-4 h-4" />
                          Add
                        </button>
                      </div>

                      {/* Active tags */}
                      {tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {tags.map((tag) => (
                            <Badge
                              key={tag}
                              className="px-3 py-1 cursor-pointer hover:opacity-80 transition-opacity text-sm"
                              style={{ background: 'rgba(26,140,255,0.15)', color: '#60a5fa', border: '1px solid rgba(26,140,255,0.3)', borderRadius: 2 }}
                              onClick={() => removeTag(tag)}
                            >
                              {tag}
                              <iconRegistry.x className="w-3 h-3 ml-1.5 inline-block" />
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Interest tag picker */}
                    {(() => {
                      const available = interests.filter((i) => !tags.includes(i.name));
                      if (available.length === 0) return null;
                      return (
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#8a8fa8' }}>Quick-add categories</p>
                          <div className="flex flex-wrap gap-2">
                            {available.slice(0, 18).map((interest) => (
                              <button
                                key={interest.id}
                                type="button"
                                onClick={() => addInterestTag(interest.name)}
                                className={cn(
                                  "flex items-center gap-2 px-3 py-1.5 text-sm transition-all",
                                  "hover:border-[#1a8cff]/50 hover:bg-[#1a8cff]/10"
                                )}
                                style={{ background: 'rgba(13,15,26,0.8)', border: '1px solid #1e2235', borderRadius: 2, color: '#8a8fa8' }}
                              >
                                <span>{getInterestEmoji(interest.name)}</span>
                                <span>{interest.name}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </FieldCard>
              </motion.div>

              {/* Submit */}
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 h-13 flex items-center justify-center gap-2 font-bold text-white transition-all hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ background: '#1a8cff', borderRadius: 2, height: 52 }}
                  >
                    {isSubmitting ? (
                      <><iconRegistry.loader className="w-5 h-5 animate-spin" />Creating...</>
                    ) : (
                      <><iconRegistry.sparkles className="w-5 h-5" />Publish Event<iconRegistry.chevronRight className="w-4 h-4 ml-1" /></>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => { showNavProgress(); router.push("/dashboard/org"); }}
                    disabled={isSubmitting}
                    className="h-13 px-8 font-semibold transition-colors hover:text-white disabled:opacity-50"
                    style={{ border: '1px solid #1e2235', borderRadius: 2, background: 'transparent', color: '#8a8fa8', height: 52 }}
                  >
                    Cancel
                  </button>
                </div>
              </motion.div>
            </div>

            {/* ── RIGHT: sticky preview ────────────────────────────────── */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 }}
              className="hidden lg:block"
            >
              <PreviewPanel
                title={titleVal}
                description={descVal}
                startTime={startTimeVal}
                locationType={locationType}
                location={locationVal}
                type={visibility}
                tags={tags}
                imageUrl={coverImage}
              />
            </motion.div>

          </div>
        </form>
      </main>
    </div>
  );
}
