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

// Inline pre-hydration boot: hooks pointerdown on every same-origin <a>
// and flips the SSR'd overlay's opacity to 1. Runs before React, so the
// spinner paints instantly even on the very first click. Hide is
// triggered by NavigationProgress when the new URL commits.
const NAV_SPINNER_BOOT = `(function(){
if(typeof window==='undefined')return;
if(window.__npInit)return;
window.__npInit=true;
var _ht=null;
window.__npShow=function(){var el=document.getElementById('__nav_progress_root');if(!el)return;if(_ht){clearTimeout(_ht);_ht=null;}el.style.transition='none';void el.offsetHeight;el.style.opacity='1';window.__npStartedAt=Date.now();};
window.__npHide=function(){var el=document.getElementById('__nav_progress_root');if(!el||!window.__npStartedAt)return;var elapsed=Date.now()-window.__npStartedAt;var MIN=180;function run(){el.style.transition='opacity 120ms ease';el.style.opacity='0';window.__npStartedAt=null;_ht=null;}if(elapsed<MIN){_ht=setTimeout(run,MIN-elapsed);}else{run();}};
function trig(e){if(e.defaultPrevented)return;if('button' in e&&e.button!==0)return;if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;var t=e.target;var a=t&&t.closest?t.closest('a'):null;if(!a)return;var h=a.getAttribute('href');if(!h||h.charAt(0)==='#'||h.indexOf('mailto:')===0||h.indexOf('tel:')===0)return;if(a.target&&a.target!==''&&a.target!=='_self')return;var u;try{u=new URL(h,window.location.href);}catch(_){return;}if(u.origin!==window.location.origin)return;if(u.pathname===window.location.pathname&&u.search===window.location.search)return;window.__npShow();}
document.addEventListener('pointerdown',trig,true);
document.addEventListener('touchstart',trig,true);
document.addEventListener('click',trig,true);
// Safety net: never let the spinner stick longer than 8s.
setInterval(function(){if(window.__npStartedAt&&Date.now()-window.__npStartedAt>8000){var el=document.getElementById('__nav_progress_root');if(el){el.style.transition='opacity 120ms ease';el.style.opacity='0';}window.__npStartedAt=null;if(_ht){clearTimeout(_ht);_ht=null;}}},1000);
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
        {/* SSR'd overlay — pre-allocated compositor layer so __npShow is a
            single GPU opacity flip that paints in the next frame. */}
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
            background: "rgba(0,0,0,0.55)",
            opacity: 0,
            willChange: "opacity",
            transform: "translateZ(0)",
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              border: "4px solid rgba(255,255,255,0.18)",
              borderTopColor: "var(--color-accent, #f59e0b)",
              animation: "__npSpin 0.7s linear infinite",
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
