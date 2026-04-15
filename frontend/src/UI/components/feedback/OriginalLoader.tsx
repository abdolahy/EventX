// Animated SVG spinner using requestAnimationFrame. Renders a petal-
// shaped path with trailing particles; purely decorative (aria-hidden).
// Wrapped by DSLoader for typical use.

"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export function OriginalLoader({ className }: { className?: string }) {
  const groupRef = useRef<SVGGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const particlesRef = useRef<SVGCircleElement[]>([]);

  useEffect(() => {
    const config = {
      rotate: true,
      particleCount: 64,
      trailSpan: 0.38,
      durationMs: 4600,
      rotationDurationMs: 28000,
      pulseDurationMs: 4200,
      strokeWidth: 5.5,
      baseRadius: 7,
      detailAmplitude: 3,
      petalCount: 7,
      curveScale: 3.9,
      point(progress: number, detailScale: number) {
        const t = progress * Math.PI * 2;
        const petals = Math.round(this.petalCount);
        const x =
          this.baseRadius * Math.cos(t) -
          this.detailAmplitude * detailScale * Math.cos(petals * t);
        const y =
          this.baseRadius * Math.sin(t) -
          this.detailAmplitude * detailScale * Math.sin(petals * t);

        return {
          x: 50 + x * this.curveScale,
          y: 50 + y * this.curveScale,
        };
      },
    };

    const group = groupRef.current;
    const path = pathRef.current;
    if (!group || !path) return;

    path.setAttribute("stroke-width", String(config.strokeWidth));
    
    // Create particles dynamically if they don't exist
    if (particlesRef.current.length === 0) {
      for (let i = 0; i < config.particleCount; i++) {
        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle.setAttribute("fill", "currentColor");
        group.appendChild(circle);
        particlesRef.current.push(circle);
      }
    }

    const particles = particlesRef.current;

    function normalizeProgress(progress: number) {
      return ((progress % 1) + 1) % 1;
    }

    function getDetailScale(time: number) {
      const pulseProgress = (time % config.pulseDurationMs) / config.pulseDurationMs;
      const pulseAngle = pulseProgress * Math.PI * 2;
      return 0.52 + ((Math.sin(pulseAngle + 0.55) + 1) / 2) * 0.48;
    }

    function getRotation(time: number) {
      if (!config.rotate) return 0;
      return -((time % config.rotationDurationMs) / config.rotationDurationMs) * 360;
    }

    function buildPath(detailScale: number, steps = 480) {
      return Array.from({ length: steps + 1 }, (_, index) => {
        const point = config.point(index / steps, detailScale);
        return `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`;
      }).join(" ");
    }

    function getParticle(index: number, progress: number, detailScale: number) {
      const tailOffset = index / (config.particleCount - 1);
      const point = config.point(
        normalizeProgress(progress - tailOffset * config.trailSpan),
        detailScale
      );
      const fade = Math.pow(1 - tailOffset, 0.56);

      return {
        x: point.x,
        y: point.y,
        radius: 0.9 + fade * 2.7,
        opacity: 0.04 + fade * 0.96,
      };
    }

    let animationId: number;
    const startedAt = performance.now();

    function render(now: number) {
      const time = now - startedAt;
      const progress = (time % config.durationMs) / config.durationMs;
      const detailScale = getDetailScale(time);

      group!.setAttribute("transform", `rotate(${getRotation(time)} 50 50)`);
      path!.setAttribute("d", buildPath(detailScale));

      particles.forEach((node, index) => {
        const particle = getParticle(index, progress, detailScale);
        node.setAttribute("cx", particle.x.toFixed(2));
        node.setAttribute("cy", particle.y.toFixed(2));
        node.setAttribute("r", particle.radius.toFixed(2));
        node.setAttribute("opacity", particle.opacity.toFixed(3));
      });

      animationId = requestAnimationFrame(render);
    }

    animationId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationId);
      particles.forEach(node => {
        if (group.contains(node)) group.removeChild(node);
      });
      particlesRef.current = [];
    };
  }, []);

  return (
    <svg 
      className={cn("w-full h-full overflow-visible block", className)} 
      viewBox="0 0 100 100" 
      fill="none" 
      aria-hidden="true"
    >
      <g ref={groupRef}>
        <path
          ref={pathRef}
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="6.5"
          opacity="0.2"
        ></path>
      </g>
    </svg>
  );
}
