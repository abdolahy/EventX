// Hand-drawn inline SVG icons used on the marketing landing page.
// Kept inline (rather than sourced from lucide-react) so the landing
// hero renders without a second network request and so we can style
// each path independently with Tailwind.

import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  strokeWidth: 1.9,
  viewBox: "0 0 24 24",
  "aria-hidden": true,
};

export function ValidateIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M20 7 10 17l-5-5" />
    </svg>
  );
}

export function PostIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M3 11.8 20.6 4.7c.8-.3 1.6.5 1.3 1.3l-7.1 17.6c-.3.8-1.4.8-1.7 0l-2.1-5.9-5.9-2.1c-.8-.3-.8-1.4 0-1.8Z" />
      <path d="M10.9 16.9 21.2 6.6" />
    </svg>
  );
}

export function AddIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

export function BlockIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 15.5 7-7" />
    </svg>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5.8 19.5c1-3 3.4-4.5 6.2-4.5s5.2 1.5 6.2 4.5" />
    </svg>
  );
}

export function MoonIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M20.2 14.5a8.7 8.7 0 1 1-10.7-10.7A7 7 0 1 0 20.2 14.5Z" />
    </svg>
  );
}

export function SunIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="3.6" />
      <path d="M12 3.2v2.2M12 18.6v2.2M3.2 12h2.2M18.6 12h2.2M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6" />
    </svg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="5" cy="12" r="1.5" />
      <circle cx="12" cy="12" r="1.5" />
      <circle cx="19" cy="12" r="1.5" />
    </svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

export function HomeIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0a1 1 0 01-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 01-1 1" />
    </svg>
  );
}
