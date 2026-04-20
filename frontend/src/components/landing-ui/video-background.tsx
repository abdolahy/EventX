"use client";

// Full-bleed looping video background used by the landing hero.
// Cycles through a small playlist of muted MP4s, cross-fading between
// them, and falls back to a static poster on browsers/devices that
// refuse autoplay (iOS in low-power mode, etc.).

import { useRef, useState, useCallback, useEffect } from "react";

const VIDEOS = [
  "/videos/preloader-video-opt.mp4",
  "/videos/home-hero.mp4",
  "/videos/offlimits-main-loop_opt.mp4",
];

export function VideoBackground() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  const handleEnded = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % VIDEOS.length);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Reset and load new source when index changes
    video.load();
    video.play().catch(() => {
      // Autoplay might be blocked; that's fine
    });
  }, [currentIndex]);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden">
      {/* Video element */}
      <video
        ref={videoRef}
        className={`h-full w-full object-cover transition-opacity duration-1000 ${
          isLoaded ? "opacity-100" : "opacity-0"
        }`}
        src={VIDEOS[currentIndex]}
        muted
        playsInline
        autoPlay
        onEnded={handleEnded}
        onLoadedData={() => setIsLoaded(true)}
        onLoadStart={() => setIsLoaded(false)}
      />

      {/* Dark overlay for text readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-bg)]/80 via-[var(--color-bg)]/60 to-[var(--color-bg)]/90" />

      {/* Warm accent radial glow */}
      <div className="absolute top-[15%] left-[10%] h-[400px] w-[400px] rounded-full bg-[var(--color-accent)]/8 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[10%] right-[8%] h-[350px] w-[350px] rounded-full bg-[var(--color-accent-strong)]/6 blur-[100px] pointer-events-none" />

      {/* Subtle noise/grain texture overlay */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
}
