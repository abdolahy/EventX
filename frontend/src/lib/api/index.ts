// Barrel for the `@/lib/api` module. Consumers import everything from
// here (`import { eventsApi, type BackendEvent } from "@/lib/api"`)
// so the individual files can be reorganised without a refactor.

export * from "./client";
export * from "./types";
export * from "./auth";
export * from "./events";
export * from "./bookings";
export * from "./users";
export * from "./messages";
export * from "./reports";
export * from "./notifications";
export * from "./organizations";
export * from "./admin";
export * from "./comments";
export * from "./friends";
export * from "./profile";
