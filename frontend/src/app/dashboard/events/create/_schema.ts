// Shared zod schema + inferred types for the Create Event form.
// Extracted so every section component can take strongly-typed props.

import { z } from "zod";

export const eventSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().optional(),
  type: z.enum(["PUBLIC", "PRIVATE"]),
  locationType: z.enum(["ONLINE", "PHYSICAL"]),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z
    .string()
    .optional()
    .refine(
      (val) => {
        if (!val) return true;
        return new Date(val) >= new Date();
      },
      { message: "End time cannot be in the past" },
    ),
  location: z.string().optional(),
  capacity: z.coerce.number().min(1).optional(),
  tags: z.array(z.string()).default([]),
  imageUrl: z.string().optional(),
});

export type EventFormValues = z.input<typeof eventSchema>;
export type EventFormData = z.output<typeof eventSchema>;
