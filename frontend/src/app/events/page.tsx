// Public "/events" browse page — server component shell so route
// transitions render server-side and `app/loading.tsx` fires during
// navigation. Interactive logic (filters, infinite scroll, search
// params) lives in the client child `EventsPageContent`.

import { Suspense } from "react";
import PageLoader from "@/components/PageLoader";
import { EventsPageContent } from "./_components/EventsPageContent";

export const dynamic = "force-dynamic";

export default function EventsPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <EventsPageContent />
    </Suspense>
  );
}
