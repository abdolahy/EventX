import { Suspense } from "react";
import PageLoader from "@/components/PageLoader";
import { LandingContent } from "./_components/LandingContent";


export default function Page() {
  return (
    <Suspense fallback={<PageLoader />}>
      <LandingContent />
    </Suspense>
  );
}
