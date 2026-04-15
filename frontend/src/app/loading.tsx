import { OriginalLoader } from "@/UI/components/feedback/OriginalLoader";

export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="h-[100px] w-[100px] text-sky-400">
        <OriginalLoader />
      </div>
    </div>
  );
}