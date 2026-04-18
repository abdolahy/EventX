import { ApiError } from "./client";

export function getApiErrorMessage(error: ApiError, fallback: string): string {
  switch (error.status) {
    case 400:
      return error.message || "Invalid request. Please check your input.";
    case 401:
      return "Session expired. Please log in again.";
    case 403:
      return "You don't have permission to perform this action.";
    case 404:
      return "Requested resource was not found.";
    case 409:
      return error.message || "This action conflicts with existing data.";
    case 422:
      return error.message || "Submitted data is invalid.";
    case 429:
      return "Too many requests. Please wait and try again.";
    case 500:
    case 502:
    case 503:
    case 504:
      return "Service temporarily unavailable. Please try again shortly.";
    default:
      return error.message || fallback;
  }
}

export function getApiErrorStatus(error: unknown): number | null {
  if (error instanceof ApiError) {
    return error.status;
  }

  return null;
}
