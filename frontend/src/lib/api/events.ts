// Event endpoints: public listing, organizer listing, tag facets,
// CRUD, publish/cancel transitions, and the recommendation surface
// (For You feed + action tracking that trains the model).

import { apiFetch } from "./client";
import type { BackendEvent } from "./types";

type EventsListResponse = {
  data: BackendEvent[];
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

export const eventsApi = {
  async list(params?: { page?: number; limit?: number; type?: "PUBLIC" | "PRIVATE"; tag?: string }) {
    const query = new URLSearchParams();
    if (params?.page) query.set("page", String(params.page));
    if (params?.limit) query.set("limit", String(params.limit));
    if (params?.type) query.set("type", params.type);
    if (params?.tag) query.set("tag", params.tag);

    const suffix = query.toString() ? `?${query.toString()}` : "";
    return apiFetch<EventsListResponse>(`/events${suffix}`);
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
    imageUrl?: string;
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

  adminCancel(id: string) {
    return apiFetch<BackendEvent>(`/events/${id}/admin-cancel`, {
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
