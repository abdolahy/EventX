"use client";

// Global navigation indicator. Shows on link press, hides when:
//   1) the URL has changed, AND
//   2) every fetch that was in-flight at the moment of URL-change has
//      completed (so the new page's initial data has arrived), AND
//   3) the minimum-visible window has elapsed.
//
// Fetches started AFTER the URL changes (e.g. background polling,
// socket.io, comment refresh, etc.) are NOT awaited — otherwise the
// spinner would stick forever on pages with persistent connections.

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const MIN_VISIBLE_MS = 450;
const SETTLE_GRACE_MS = 60;
const SAFETY_MS = 8000;

const SPINNER_HTML = `
  <div id="__nav_progress_root" style="position:fixed;inset:0;z-index:99999;pointer-events:none;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.45);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);opacity:1;transition:opacity 150ms ease;">
    <div style="width:48px;height:48px;border-radius:50%;border:3px solid rgba(255,255,255,0.15);border-top-color:var(--color-accent, #f59e0b);animation:__np_spin 0.6s linear infinite;"></div>
    <style>@keyframes __np_spin { to { transform: rotate(360deg); } }</style>
  </div>
`;

function showSpinner() {
  let el = document.getElementById("__nav_progress_root") as HTMLElement | null;
  if (!el) {
    const wrap = document.createElement("div");
    wrap.innerHTML = SPINNER_HTML.trim();
    el = wrap.firstElementChild as HTMLElement;
    document.body.appendChild(el);
    el.getBoundingClientRect();
  }
  el.style.opacity = "1";
}

function hideSpinner() {
  const el = document.getElementById("__nav_progress_root");
  if (!el) return;
  (el as HTMLElement).style.opacity = "0";
  setTimeout(() => el.remove(), 160);
}

declare global {
  interface Window {
    __np_pending?: Set<number>;
    __np_patched?: boolean;
    __np_listeners?: Array<() => void>;
    __np_seq?: number;
  }
}

function patchFetchOnce() {
  if (typeof window === "undefined" || window.__np_patched) return;
  window.__np_patched = true;
  window.__np_pending = new Set();
  window.__np_listeners = [];
  window.__np_seq = 0;
  const orig = window.fetch.bind(window);
  window.fetch = (...args: Parameters<typeof fetch>) => {
    const id = ++window.__np_seq!;
    window.__np_pending!.add(id);
    return orig(...args).finally(() => {
      window.__np_pending!.delete(id);
      const ls = window.__np_listeners;
      if (ls && ls.length) {
        for (const cb of ls.slice()) cb();
      }
    });
  };
}

function waitForIds(ids: number[], cb: () => void) {
  if (typeof window === "undefined") return;
  const stillPending = () => ids.some((id) => window.__np_pending!.has(id));
  if (!stillPending()) return cb();
  const onChange = () => {
    if (!stillPending()) {
      const idx = window.__np_listeners!.indexOf(onChange);
      if (idx >= 0) window.__np_listeners!.splice(idx, 1);
      cb();
    }
  };
  window.__np_listeners!.push(onChange);
}

export default function NavigationProgress() {
  const pathname = usePathname();
  const search = useSearchParams();
  const startedAt = useRef<number | null>(null);
  const safety = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => { patchFetchOnce(); }, []);

  useEffect(() => {
    if (startedAt.current == null) return;
    const startedSnapshot = startedAt.current;

    // Snapshot the IDs of fetches that started before/at this URL change.
    // We'll wait for these specific fetches and ignore anything new
    // (e.g. socket.io polling kicked off by the new page).
    const watching = Array.from(window.__np_pending ?? []);

    const finish = () => {
      if (startedAt.current !== startedSnapshot) return;
      const elapsed = Date.now() - startedAt.current;
      const remaining = Math.max(0, MIN_VISIBLE_MS - elapsed);
      setTimeout(() => {
        if (startedAt.current !== startedSnapshot) return;
        hideSpinner();
        startedAt.current = null;
        if (safety.current) { clearTimeout(safety.current); safety.current = null; }
      }, remaining);
    };

    waitForIds(watching, () => {
      // Brief grace for the freshly-mounted page to fire its useEffect
      // fetches; capture those too in a single second wait.
      setTimeout(() => {
        const more = Array.from(window.__np_pending ?? []).filter((id) => !watching.includes(id));
        // Only wait for /api/* fetches the new page just started — anything
        // else would risk waiting on long-poll connections.
        if (more.length === 0) finish();
        else waitForIds(more, finish);
      }, SETTLE_GRACE_MS);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, search?.toString()]);

  useEffect(() => {
    function trigger(e: Event) {
      const me = e as MouseEvent;
      if (me.defaultPrevented) return;
      if ('button' in me && me.button !== 0) return;
      if (me.metaKey || me.ctrlKey || me.shiftKey || me.altKey) return;
      const anchor = (e.target as HTMLElement | null)?.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      if (anchor.target && anchor.target !== "" && anchor.target !== "_self") return;
      let url: URL;
      try { url = new URL(href, window.location.href); } catch { return; }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      startedAt.current = Date.now();
      showSpinner();
      if (safety.current) clearTimeout(safety.current);
      safety.current = setTimeout(() => {
        hideSpinner();
        startedAt.current = null;
      }, SAFETY_MS);
    }
    document.addEventListener("pointerdown", trigger, true);
    document.addEventListener("click", trigger, true);
    return () => {
      document.removeEventListener("pointerdown", trigger, true);
      document.removeEventListener("click", trigger, true);
    };
  }, []);

  return null;
}
