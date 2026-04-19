// Local view-model for the event detail page. Mapped once from the backend
// shape in page.tsx, then passed to the presentational sub-components.
export interface EventDetail {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  location: string | null;
  event_date: string;
  end_date: string | null;
  event_type: string;
  max_attendees: number | null;
  tags: string[] | null;
  is_private: boolean;
  organizer_id: string | null;
  organizer_name: string | null;
  organizer_username: string | null;
  status: string;
}
