import { Suspense } from "react";
import PageLoader from "@/components/PageLoader";
import { PageContent } from "./_components/PageContent";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Suspense fallback={<PageLoader />}>
      <PageContent />
    </Suspense>
  );
}
