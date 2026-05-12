// Booking endpoints: reserve a spot on an event, list bookings by event
// or user, and the confirm/cancel state transitions. List endpoints
// unwrap the `{ data }` envelope so callers get a plain array.

import { apiFetch } from "./client";
import type { BackendBooking } from "./types";

export const bookingsApi = {
  book(eventId: string, userId: string) {
    return apiFetch<BackendBooking>(`/bookings/events/${eventId}`, {
      method: "POST",
      body: JSON.stringify({ userId }),
    });
  },

  async listByEvent(eventId: string) {
    const response = await apiFetch<{ data: BackendBooking[] }>(
      `/bookings/events/${eventId}`,
    );
    return response.data;
  },

  async listByUser(userId: string) {
    const response = await apiFetch<{ data: BackendBooking[] }>(
      `/bookings/user/${userId}`,
    );
    return response.data;
  },

  confirm(bookingId: string) {
    return apiFetch<BackendBooking>(`/bookings/${bookingId}/confirm`, {
      method: "PATCH",
    });
  },

  getById(bookingId: string) {
    return apiFetch<BackendBooking>(`/bookings/${bookingId}`);
  },

  cancel(bookingId: string) {
    return apiFetch<BackendBooking>(`/bookings/${bookingId}/cancel`, {
      method: "PATCH",
    });
  },
};
