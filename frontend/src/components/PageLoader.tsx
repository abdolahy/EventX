"use client";

// Clean route-level loading indicator. Shown by Next.js loading.tsx
// only while the server component is fetching/rendering data.

export default function PageLoader() {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center" style={{ background: 'rgba(8,9,15,0.92)' }}>
      <div className="w-10 h-10 border-2 border-t-transparent animate-spin" style={{ borderColor: '#1e2235', borderTopColor: '#1a8cff', borderRadius: '50%' }} />
    </div>
  );
}
