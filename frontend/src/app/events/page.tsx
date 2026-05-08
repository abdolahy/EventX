import { Suspense } from "react";
import PageLoader from "@/components/PageLoader";
import { EventsPageContent } from "./_components/EventsPageContent";

export default function EventsPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <EventsPageContent />
    </Suspense>
  );
}
