// Event endpoints: public listing, organizer listing, tag facets,
// CRUD, publish/cancel transitions, and the recommendation surface
// (For You feed + action tracking that trains the model).

import { apiFetch } from "./client";
import type { BackendEvent } from "./types";

export const eventsApi = {
  async list() {
    const response = await apiFetch<{ data: BackendEvent[] }>("/events");
    return response.data;
  },

  async listByOrganizer(organizerId: string) {
    const response = await apiFetch<{ data: BackendEvent[] }>(
      `/events/organizer/${organizerId}`,
    );
    return response.data;
  },

  async listTags() {
    const response = await apiFetch<{ data: { tag: string; count: number }[] }>(
      "/events/tags",
    );
    return response.data;
  },

  get(id: string) {
    return apiFetch<BackendEvent>(`/events/${id}`);
  },

  create(data: {
    title: string;
    description?: string;
    type: "PUBLIC" | "PRIVATE";
    startTime: string;
    endTime?: string;
    locationType: "ONLINE" | "PHYSICAL";
    location?: string;
    capacity?: number;
    organizerId: string;
    tags?: string[];
  }) {
    return apiFetch<BackendEvent>("/events", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  publish(id: string) {
    return apiFetch<BackendEvent>(`/events/${id}/publish`, {
      method: "PATCH",
    });
  },

  cancel(id: string) {
    return apiFetch<BackendEvent>(`/events/${id}/cancel`, {
      method: "PATCH",
    });
  },

  async getRecommendations() {
    const response = await apiFetch<{ data: BackendEvent[] }>(
      "/recommendations",
    );
    return response.data;
  },

  recordAction(eventId: string, action: string, duration?: number) {
    return apiFetch(`/recommendations/events/${eventId}/action`, {
      method: "POST",
      body: JSON.stringify({ action, duration }),
    });
  },

  update(id: string, data: Partial<BackendEvent>) {
    return apiFetch<BackendEvent>(`/events/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  remove(id: string) {
    return apiFetch<{ message: string }>(`/events/${id}`, {
      method: "DELETE",
    });
  },
};
