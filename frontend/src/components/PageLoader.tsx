"use client";

// Clean route-level loading indicator. Shown by Next.js loading.tsx
// only while the server component is fetching/rendering data.

export default function PageLoader() {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/80 backdrop-blur-sm">
      <div className="w-12 h-12 rounded-full border-4 border-gray-600 border-t-purple-500 animate-spin" />
    </div>
  );
}
