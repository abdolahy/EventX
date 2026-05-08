"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export const NAVIGATION_PROGRESS_START_EVENT = "eventx:navigation-progress-start";

export default function NavigationProgress() {
  const pathname = usePathname();
  const [width, setWidth] = useState(0);
  const [visible, setVisible] = useState(false);
  const prevPathname = useRef(pathname);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const widthTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  function clearAllTimers() {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    if (safetyTimer.current) clearTimeout(safetyTimer.current);
    widthTimers.current.forEach(clearTimeout);
    widthTimers.current = [];
  }

  function startProgress() {
    clearAllTimers();
    setVisible(true);
    setWidth(0);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setWidth(25);
        widthTimers.current.push(setTimeout(() => setWidth(55), 250));
        widthTimers.current.push(setTimeout(() => setWidth(78), 600));
      })
    );
    safetyTimer.current = setTimeout(() => finishProgress(), 8000);
  }

  function finishProgress() {
    clearAllTimers();
    setWidth(100);
    hideTimer.current = setTimeout(() => setVisible(false), 250);
  }

  useEffect(() => {
    function onLinkClick(e: MouseEvent) {
      const anchor = (e.target as Element).closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href") ?? "";
      if (
        !href ||
        href.startsWith("http") ||
        href.startsWith("//") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        href.startsWith("#")
      )
        return;
      startProgress();
    }

    function onNavStart() {
      startProgress();
    }

    document.addEventListener("click", onLinkClick, true);
    window.addEventListener(NAVIGATION_PROGRESS_START_EVENT, onNavStart);
    return () => {
      document.removeEventListener("click", onLinkClick, true);
      window.removeEventListener(NAVIGATION_PROGRESS_START_EVENT, onNavStart);
      clearAllTimers();
    };
  }, []);

  useEffect(() => {
    if (prevPathname.current !== pathname) {
      prevPathname.current = pathname;
      finishProgress();
    }
  }, [pathname]);

  if (!visible) return null;

  return (
    <>
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          height: "3px",
          width: `${width}%`,
          background: "var(--color-accent, #6366f1)",
          zIndex: 9999,
          pointerEvents: "none",
          boxShadow: "0 0 10px var(--color-accent, #6366f1), 0 0 4px var(--color-accent, #6366f1)",
          transition:
            width === 0
              ? "none"
              : width === 100
              ? "width 150ms ease-out"
              : "width 350ms ease-out",
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 9998,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
          backgroundColor: "rgba(0, 0, 0, 0.35)",
          backdropFilter: "blur(3px)",
          WebkitBackdropFilter: "blur(3px)",
        }}
      >
        <div style={{ position: "relative", height: 40, width: 40 }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              border: "2px solid var(--color-border, rgba(255,255,255,0.12))",
            }}
          />
          <div
            className="animate-spin"
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              border: "2px solid var(--color-accent, #6366f1)",
              borderTopColor: "transparent",
              animationDuration: "0.6s",
            }}
          />
        </div>
      </div>
    </>
  );
}
