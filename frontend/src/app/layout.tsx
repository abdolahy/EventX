// Next.js root layout. Everything in the app is wrapped by this file.
//
// Kept intentionally tiny: we declare metadata + the <html>/<body>
// shell and hand off to `<Providers>` for the real work (react-query,
// auth, error boundary, toaster, tooltips). `suppressHydrationWarning`
// is set because we force `data-theme="dark"` server-side and the
// theme switcher may adjust it client-side.

import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/providers/Providers";
import NavigationProgress from "@/components/NavigationProgress";
import FloatingChat from "@/components/FloatingChat";
import { Suspense } from "react";
import Script from "next/script";

export const metadata: Metadata = {
  title: "EventX — Book Your Events",
  description: "Discover conferences, workshops, and experiences. A warm, premium event collaboration workspace.",
};

// Inline pre-hydration spinner: runs before any React/JS chunk loads, so
// the spinner appears instantly on the very first link click — no
// hydration delay, no perceived lag. Hide is handled in
// NavigationProgress after URL change + in-flight fetches settle.
const NAV_SPINNER_BOOT = `(function(){
if(typeof window==='undefined')return;
if(window.__npInit)return;
window.__npInit=true;
window.__npPending=new Set();
window.__npSeq=0;
window.__npListeners=[];
var of=window.fetch?window.fetch.bind(window):null;
if(of){window.fetch=function(){var id=++window.__npSeq;window.__npPending.add(id);return of.apply(null,arguments).finally(function(){window.__npPending.delete(id);for(var i=0;i<window.__npListeners.length;i++)window.__npListeners[i]();});};}
window.__npShow=function(){var el=document.getElementById('__nav_progress_root');if(!el)return;el.style.transition='none';el.style.opacity='1';el.style.visibility='visible';window.__npStartedAt=Date.now();};
window.__npHide=function(){var el=document.getElementById('__nav_progress_root');if(!el)return;el.style.transition='opacity 120ms ease';el.style.opacity='0';window.__npStartedAt=null;setTimeout(function(){if(!window.__npStartedAt&&el)el.style.visibility='hidden';},140);};
function trig(e){if(e.defaultPrevented)return;if('button' in e && e.button!==0)return;if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;var t=e.target;var a=t&&t.closest?t.closest('a'):null;if(!a)return;var h=a.getAttribute('href');if(!h||h.charAt(0)==='#'||h.indexOf('mailto:')===0||h.indexOf('tel:')===0)return;if(a.target&&a.target!==''&&a.target!=='_self')return;var u;try{u=new URL(h,window.location.href);}catch(_){return;}if(u.origin!==window.location.origin)return;if(u.pathname===window.location.pathname&&u.search===window.location.search)return;window.__npShow();}
document.addEventListener('pointerdown',trig,true);
document.addEventListener('mousedown',trig,true);
document.addEventListener('touchstart',trig,true);
document.addEventListener('click',trig,true);
setInterval(function(){if(window.__npStartedAt&&Date.now()-window.__npStartedAt>8000)window.__npHide();},1000);
})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className="dark min-h-full antialiased"
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {/* SSR'd spinner element — already laid out, paints in one frame on toggle */}
        <div
          id="__nav_progress_root"
          aria-hidden
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 99999,
            pointerEvents: "none",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(0,0,0,0.45)",
            backdropFilter: "blur(4px)",
            WebkitBackdropFilter: "blur(4px)",
            opacity: 1,
            visibility: "hidden",
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: "50%",
              border: "3px solid rgba(255,255,255,0.15)",
              borderTopColor: "var(--color-accent, #f59e0b)",
              animation: "__npSpin 0.6s linear infinite",
            }}
          />
          <style>{`@keyframes __npSpin{to{transform:rotate(360deg)}}`}</style>
        </div>
        <script dangerouslySetInnerHTML={{ __html: NAV_SPINNER_BOOT }} />
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9280436569218720"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
        <Suspense fallback={null}><NavigationProgress /></Suspense>
        <Providers>{children}<FloatingChat /></Providers>
      </body>
    </html>
  );
}
