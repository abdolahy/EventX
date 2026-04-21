// Icons used on the marketing landing page. Sourced from the icons8
// set for visual consistency with the rest of the application.

import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const base: SVGProps<SVGSVGElement> = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 24 24",
  fill: "currentColor",
  "aria-hidden": true,
};

const strokeBase: SVGProps<SVGSVGElement> = {
  ...base,
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  strokeWidth: 1.9,
};

export function ValidateIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M5.3,10.8c-1-1-2.6-1-3.5,0s-1,2.6,0,3.5l4.6,4.6c1.4,1.4,3.8,1.4,5.2,0l0.9-0.9L5.3,10.8z" opacity=".35" />
      <path d="M22.3,4.7c-1-1-2.6-1-3.5,0L9,14.5l3.5,3.5l9.7-9.7C23.2,7.3,23.2,5.7,22.3,4.7z" />
    </svg>
  );
}

export function PostIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M20.779,13.976l-14.319,7.16C4.87,21.931,3,20.775,3,18.998V5.002c0-1.777,1.87-2.933,3.459-2.138l14.319,7.16C22.407,10.838,22.407,13.162,20.779,13.976z" opacity=".35" />
      <path d="M15.425,12.67L3,15l-1.252-1.252c-0.965-0.965-0.965-2.531,0-3.496L3,9l12.425,2.33C16.167,11.469,16.167,12.531,15.425,12.67z" />
    </svg>
  );
}

export function AddIcon(props: IconProps) {
  return (
    <svg {...strokeBase} {...props}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

export function BlockIcon(props: IconProps) {
  return (
    <svg {...strokeBase} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 15.5 7-7" />
    </svg>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect width="10" height="4" x="7" y="15" opacity=".35" />
      <circle cx="12" cy="7" r="5" opacity=".35" />
      <path d="M20.943,17.406C20.67,15.981,19.343,15,17.892,15h-1.915c-0.913,1.208-2.347,2-3.977,2s-3.065-0.792-3.977-2H7.001c-2.344,0-3.671,0.981-3.944,2.406C2.689,19.323,4.149,21,6,21h12C19.851,21,21.311,19.323,20.943,17.406z" />
    </svg>
  );
}

export function MoonIcon(props: IconProps) {
  return (
    <svg {...strokeBase} {...props}>
      <path d="M20.2 14.5a8.7 8.7 0 1 1-10.7-10.7A7 7 0 1 0 20.2 14.5Z" />
    </svg>
  );
}

export function SunIcon(props: IconProps) {
  return (
    <svg {...strokeBase} {...props}>
      <circle cx="12" cy="12" r="3.6" />
      <path d="M12 3.2v2.2M12 18.6v2.2M3.2 12h2.2M18.6 12h2.2M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6" />
    </svg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <svg {...strokeBase} {...props}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M20,7H4C2.9,7,2,6.1,2,5s0.9-2,2-2h16c1.1,0,2,0.9,2,2S21.1,7,20,7z" />
      <path d="M20,21H4c-1.1,0-2-0.9-2-2s0.9-2,2-2h16c1.1,0,2,0.9,2,2S21.1,21,20,21z" />
      <path d="M20,14H4c-1.1,0-2-0.9-2-2s0.9-2,2-2h16c1.1,0,2,0.9,2,2S21.1,14,20,14z" opacity=".35" />
    </svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg {...strokeBase} {...props}>
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

export function HomeIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M18,21H6c-1.7,0-3-1.3-3-3V8.8c0-1.1,0.6-2.1,1.5-2.6l6-3.3c0.9-0.5,2-0.5,2.9,0l6,3.3c1,0.5,1.5,1.5,1.5,2.6V18C21,19.7,19.7,21,18,21z" opacity=".35" />
      <path d="M15,21H9v-6c0-1.1,0.9-2,2-2h2c1.1,0,2,0.9,2,2V21z" />
    </svg>
  );
}
