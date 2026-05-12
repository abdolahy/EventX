// Central map of icon names to inline SVG components sourced from the
// icons8 set in /public/icons. Fallback icons (no icons8 equivalent)
// are defined as simple inline SVGs. Keep alphabetised. Add new icons
// here so DSIcon can reference them by string key.

import type { SVGProps, FC } from "react";

export type IconComponent = FC<SVGProps<SVGSVGElement>>;

// ── helpers ──────────────────────────────────────────────────────────

/** Shared base props for every icon */
const base: SVGProps<SVGSVGElement> = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 24 24",
  fill: "currentColor",
  "aria-hidden": true,
};

// ── icons8 icons ─────────────────────────────────────────────────────

const AlertTriangleIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M12 2L1 21h22L12 2z" opacity=".35" />
    <path d="M12 14a1 1 0 0 1-1-1V9a1 1 0 1 1 2 0v4a1 1 0 0 1-1 1zm0 4a1 1 0 1 1 0-2 1 1 0 0 1 0 2z" />
  </svg>
);

const ArrowLeftIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 12H5" />
    <path d="m12 19-7-7 7-7" />
  </svg>
);

const ArrowRightIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
);

const AtSignIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <circle cx="12" cy="12" r="10" opacity=".35" />
    <path d="M12.579,4.021c-2.322-0.166-4.596,0.683-6.236,2.323c-1.64,1.64-2.486,3.912-2.322,6.234C4.314,16.74,7.934,20,12.26,20H14c0.552,0,1-0.447,1-1s-0.448-1-1-1h-1.74c-3.281,0-6.024-2.443-6.244-5.562c-0.123-1.744,0.512-3.45,1.742-4.68c1.229-1.23,2.935-1.86,4.681-1.743C15.557,6.235,18,8.979,18,12.26V13c0,0.552-0.449,1-1,1s-1-0.448-1-1v-1c0-2.206-1.794-4-4-4s-4,1.794-4,4s1.794,4,4,4c1.05,0,2-0.415,2.714-1.08C15.265,15.575,16.08,16,17,16c1.654,0,3-1.346,3-3v-0.74C20,7.934,16.74,4.313,12.579,4.021z M12,14c-1.103,0-2-0.897-2-2s0.897-2,2-2s2,0.897,2,2S13.103,14,12,14z" />
  </svg>
);

const BanIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <path d="m5.7 5.7 12.6 12.6" />
  </svg>
);

const BellIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M15,20c0,1.7-1.3,3-3,3s-3-1.3-3-3H15z" />
    <path d="M19,10.7V9.3c0-3.8-3-7.2-6.8-7.3C8.3,1.9,5,5.1,5,9v1.7c0,1.5-0.5,3-1.4,4.2l-1.1,1.5C2.2,16.8,2,17.3,2,17.8l0,0C2,19,3,20,4.3,20H9l3,0.4l3-0.4h4.8c1.2,0,2.3-1,2.3-2.3l0,0c0-0.5-0.2-1-0.5-1.4l-1.1-1.5C19.5,13.7,19,12.2,19,10.7z" opacity=".35" />
  </svg>
);

const BuildingIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
    <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
    <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
    <path d="M10 6h4" /><path d="M10 10h4" /><path d="M10 14h4" /><path d="M10 18h4" />
  </svg>
);

const BookOpenIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
  </svg>
);

const CalendarIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M18,21H6c-1.7,0-3-1.3-3-3V7h18v11C21,19.7,19.7,21,18,21z" opacity=".35" />
    <path d="M18,3H6C4.3,3,3,4.3,3,6v1h18V6C21,4.3,19.7,3,18,3z" />
    <g>
      <circle cx="14" cy="18" r="1" /><circle cx="10" cy="18" r="1" /><circle cx="6" cy="18" r="1" />
      <circle cx="6" cy="14" r="1" /><circle cx="10" cy="14" r="1" /><circle cx="14" cy="14" r="1" />
      <circle cx="18" cy="14" r="1" /><circle cx="18" cy="10" r="1" /><circle cx="14" cy="10" r="1" />
      <circle cx="10" cy="10" r="1" />
    </g>
  </svg>
);

const CalendarXIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M18,21H6c-1.7,0-3-1.3-3-3V7h18v11C21,19.7,19.7,21,18,21z" opacity=".35" />
    <path d="M18,3H6C4.3,3,3,4.3,3,6v1h18V6C21,4.3,19.7,3,18,3z" />
    <path d="M15 11l-6 6M9 11l6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const CheckIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M5.3,10.8c-1-1-2.6-1-3.5,0s-1,2.6,0,3.5l4.6,4.6c1.4,1.4,3.8,1.4,5.2,0l0.9-0.9L5.3,10.8z" opacity=".35" />
    <path d="M22.3,4.7c-1-1-2.6-1-3.5,0L9,14.5l3.5,3.5l9.7-9.7C23.2,7.3,23.2,5.7,22.3,4.7z" />
  </svg>
);

const ChevronDownIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const ChevronRightIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="m9 18 6-6-6-6" />
  </svg>
);

const ClockIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <circle cx="12" cy="12" r="10" opacity=".35" />
    <path d="M12 6v6l4 2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CommentIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M12,2C6.477,2,2,6.477,2,12c0,1.592,0.382,3.091,1.043,4.427l-1.005,4.019c-0.229,0.915,0.6,1.745,1.516,1.516l4.019-1.005C8.909,21.618,10.408,22,12,22c5.523,0,10-4.477,10-10S17.523,2,12,2z" opacity=".35" />
  </svg>
);

const CookieIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M22,9.5C22,5.358,18.642,2,14.5,2c-3.385,0-6.244,2.243-7.177,5.323C8.013,7.115,8.743,7,9.5,7c4.142,0,7.5,3.358,7.5,7.5c0,0.757-0.115,1.487-0.323,2.177C19.757,15.744,22,12.885,22,9.5z" opacity=".35" />
    <circle cx="5" cy="14" r="1" opacity=".35" /><circle cx="12" cy="12" r="1" opacity=".35" /><circle cx="12.5" cy="16.5" r="1.5" opacity=".35" />
    <g><circle cx="18" cy="10" r="1" /><circle cx="18" cy="6" r="1" /><circle cx="13.5" cy="5.5" r="1.5" /></g>
    <path d="M9.5,7C5.358,7,2,10.358,2,14.5S5.358,22,9.5,22s7.5-3.358,7.5-7.5S13.642,7,9.5,7z M5,15c-0.552,0-1-0.448-1-1c0-0.552,0.448-1,1-1s1,0.448,1,1C6,14.552,5.552,15,5,15z M12,11c0.552,0,1,0.448,1,1c0,0.552-0.448,1-1,1s-1-0.448-1-1C11,11.448,11.448,11,12,11z M12.5,18c-0.828,0-1.5-0.672-1.5-1.5s0.672-1.5,1.5-1.5s1.5,0.672,1.5,1.5S13.328,18,12.5,18z" />
  </svg>
);

const CrownIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14" />
  </svg>
);

const DatabaseIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5" /><path d="M3 12c0 1.7 4 3 9 3s9-1.3 9-3" />
  </svg>
);

const EventIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M14.7,16.3l-7-7c-0.4-0.4-1-0.4-1.4,0C6,9.6,5.9,10.2,6.2,10.5L3.1,19c-0.4,1.2,0.7,2.4,1.9,1.9l8.4-3.1c0.2,0.1,0.3,0.2,0.5,0.2c0.3,0,0.5-0.1,0.7-0.3C15.1,17.3,15.1,16.7,14.7,16.3z" opacity=".35" />
  </svg>
);

const EventAcceptedIcon: IconComponent = (props) => (
  <svg {...base} {...props} fillRule="evenodd" clipRule="evenodd">
    <path d="M15,19c0-2.209,1.791-4,4-4c0.732,0,1.41,0.211,2,0.555V6H3v12c0,1.657,1.343,3,3,3h9.555C15.211,20.41,15,19.732,15,19z" opacity=".35" />
    <path d="M18,3H6C4.343,3,3,4.343,3,6v1h18V6C21,4.343,19.657,3,18,3z" />
    <path fillRule="evenodd" d="M14.866,14.753l1.645-1.7c0.17-0.176,0.229-0.431,0.154-0.664c-0.076-0.233-0.274-0.405-0.515-0.447l-2.33-0.408c-0.027-0.005-0.053-0.016-0.075-0.032c-0.022-0.016-0.04-0.037-0.053-0.061l-1.108-2.09C12.47,9.135,12.245,9,12,9s-0.47,0.135-0.584,0.351l-1.108,2.09c-0.013,0.024-0.031,0.045-0.053,0.061c-0.022,0.016-0.048,0.027-0.075,0.032l-2.33,0.408c-0.241,0.042-0.439,0.214-0.515,0.447c-0.076,0.233-0.017,0.488,0.154,0.664l1.645,1.7c0.019,0.02,0.033,0.043,0.042,0.07c0.009,0.026,0.011,0.054,0.007,0.081l-0.332,2.342c-0.034,0.242,0.068,0.484,0.266,0.628c0.198,0.144,0.459,0.166,0.679,0.059l2.125-1.039c0.025-0.012,0.052-0.018,0.079-0.018s0.054,0.006,0.079,0.018l2.125,1.039c0.22,0.108,0.481,0.085,0.679-0.059c0.198-0.144,0.3-0.385,0.266-0.628l-0.332-2.342c-0.004-0.027-0.002-0.055,0.007-0.081C14.833,14.797,14.847,14.773,14.866,14.753z" clipRule="evenodd" />
    <circle cx="19" cy="19" r="4" opacity=".35" />
    <path d="M19,14c-2.761,0-5,2.239-5,5s2.239,5,5,5s5-2.239,5-5S21.761,14,19,14z M21.619,18.619l-2.5,2.5c-0.165,0.165-0.385,0.256-0.619,0.256s-0.454-0.091-0.619-0.256l-1.5-1.5c-0.341-0.342-0.341-0.896,0-1.238c0.341-0.34,0.896-0.34,1.237,0l0.881,0.882l1.881-1.882c0.341-0.34,0.896-0.34,1.237,0C21.96,17.723,21.96,18.277,21.619,18.619z" />
  </svg>
);

const DownloadIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" />
  </svg>
);

const EyeIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" />
  </svg>
);

const FileTextIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M4,19V5c0-1.657,1.343-3,3-3h7l6,6v11c0,1.657-1.343,3-3,3H7C5.343,22,4,20.657,4,19z" opacity=".35" />
    <path d="M14,6V2l6,6h-4C14.895,8,14,7.105,14,6z" />
    <path d="M17.897,19H19v3.5c0,0.828,0.672,1.5,1.5,1.5s1.5-0.672,1.5-1.5V19h1.103c0.664,0,1.039-0.761,0.634-1.287l-2.603-3.387c-0.32-0.417-0.948-0.417-1.269,0l-2.603,3.387C16.858,18.239,17.234,19,17.897,19z" />
  </svg>
);

const FlagIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" /><line x1="4" x2="4" y1="22" y2="15" />
  </svg>
);

const GlobeIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <circle cx="12" cy="12" r="9" opacity=".35" />
    <path d="M12,2C6.486,2,2,6.486,2,12s4.486,10,10,10s10-4.486,10-10S17.514,2,12,2z M19.931,11h-2.954c-0.111-2.442-0.624-4.577-1.416-6.154C17.903,6.017,19.591,8.299,19.931,11z M12,20c-1.137,0-2.751-2.697-2.972-7h5.945C14.751,17.303,13.137,20,12,20z M9.028,11C9.249,6.697,10.863,4,12,4s2.751,2.697,2.972,7H9.028z M8.44,4.846C7.648,6.423,7.134,8.558,7.024,11H4.069C4.409,8.299,6.097,6.017,8.44,4.846z M4.069,13h2.954c0.111,2.442,0.624,4.577,1.416,6.154C6.097,17.983,4.409,15.701,4.069,13z M15.56,19.154c0.792-1.577,1.305-3.711,1.416-6.154h2.954C19.591,15.701,17.903,17.983,15.56,19.154z" />
  </svg>
);


const ImageIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </svg>
);
const HomeIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M18,21H6c-1.7,0-3-1.3-3-3V8.8c0-1.1,0.6-2.1,1.5-2.6l6-3.3c0.9-0.5,2-0.5,2.9,0l6,3.3c1,0.5,1.5,1.5,1.5,2.6V18C21,19.7,19.7,21,18,21z" opacity=".35" />
    <path d="M15,21H9v-6c0-1.1,0.9-2,2-2h2c1.1,0,2,0.9,2,2V21z" />
  </svg>
);

const HeartIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
  </svg>
);

const InfoIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <circle cx="12" cy="12" r="10" opacity=".35" />
    <path d="M12 16v-4M12 8h.01" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const LoaderIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

const LinkIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
);

const LockIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M18,21H6c-1.7,0-3-1.3-3-3v-8c0-1.7,1.3-3,3-3h12c1.7,0,3,1.3,3,3v8C21,19.7,19.7,21,18,21z" opacity=".35" />
    <path d="M8,7c0-2.2,1.8-4,4-4s4,1.8,4,4h2c0-3.3-2.7-6-6-6S6,3.7,6,7H8z" />
    <path d="M12,12c-1.1,0-2,0.9-2,2s0.9,2,2,2s2-0.9,2-2S13.1,12,12,12z" />
  </svg>
);

const LoginIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M20,5v14c0,1.657-1.343,3-3,3H7c-1.657,0-3-1.343-3-3V5c0-1.657,1.343-3,3-3h10C18.657,2,20,3.343,20,5z" opacity=".35" />
    <path d="M13,10H6c-1.105,0-2,0.895-2,2s0.895,2,2,2h7V10z" />
    <path d="M7.421,16.131c0,0.771-0.93,1.159-1.478,0.616L2.05,12.891c-0.495-0.491-0.495-1.291,0-1.782l3.893-3.856c0.548-0.542,1.478-0.154,1.478,0.616V16.131z" />
  </svg>
);

const LogoutIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M20,5v14c0,1.657-1.343,3-3,3H7c-1.657,0-3-1.343-3-3V5c0-1.657,1.343-3,3-3h10C18.657,2,20,3.343,20,5z" opacity=".35" />
    <path d="M18,10h-7c-1.105,0-2,0.895-2,2s0.895,2,2,2h7V10z" />
    <path d="M16.579,16.131c0,0.771,0.93,1.159,1.478,0.616l3.893-3.856c0.495-0.491,0.495-1.291,0-1.782l-3.893-3.856c-0.548-0.542-1.478-0.154-1.478,0.616V16.131z" />
  </svg>
);

const MailIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M2,17V8c0-1.657,1.343-3,3-3h14c1.657,0,3,1.343,3,3v9c0,1.657-1.343,3-3,3H5C3.343,20,2,18.657,2,17z" opacity=".35" />
    <path d="M22,8c0-0.478-0.122-0.924-0.321-1.325l-8.187,4.912c-0.919,0.552-2.063,0.552-2.983,0L2.321,6.675C2.122,7.076,2,7.522,2,8v1.981l6.964,4.179c0.937,0.562,1.986,0.843,3.036,0.843c1.049,0,2.1-0.281,3.035-0.843L22,9.981V8z" />
  </svg>
);

const MailReadIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M2,17V8c0-1.657,1.343-3,3-3h14c1.657,0,3,1.343,3,3v9c0,1.657-1.343,3-3,3H5C3.343,20,2,18.657,2,17z" opacity=".35" />
    <path d="M22,8c0-0.478-0.122-0.924-0.321-1.325l-8.187,4.912c-0.919,0.552-2.063,0.552-2.983,0L2.321,6.675C2.122,7.076,2,7.522,2,8v1.981l6.964,4.179c0.937,0.562,1.986,0.843,3.036,0.843c1.049,0,2.1-0.281,3.035-0.843L22,9.981V8z" />
  </svg>
);

const MapPinIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M22,5c0-1.7-1.3-3-3-3c-1,0-1.8,0.5-2.3,1.2C15.2,2.5,13.6,2,12,2C6.4,2,2,6.5,2,12s4.5,10,10,10s10-4.7,10-10c0-1.7-0.4-3.3-1.2-4.7C21.5,6.8,22,6,22,5z" opacity=".35" />
    <path d="M19,0c-2.8,0-5,2.2-5,5c0,2,2,4.7,3.5,6.4c0.8,0.9,2.3,0.9,3.1,0C22,9.7,24,7,24,5C24,2.3,21.7,0,19,0z M19,7.2c-1.2,0-2.1-1-2.1-2.1S17.9,3,19,3s2.1,1,2.1,2.1S20.1,7.2,19,7.2z" />
    <path d="M19.8,14c-0.6,2.2-2.2,4.2-4.2,5.2c0.7-1.5,1.2-3.5,1.4-5.7c-0.3-0.2-0.6-0.4-0.9-0.7c-0.4-0.5-0.9-1-1.3-1.6H9c0.2-4.3,1.9-7,3.1-7c0.1-0.7,0.3-1.5,0.6-2.2c-0.2,0-0.5,0-0.7,0C6.5,1.9,2,6.3,2,12c0,5.5,4.5,10,10,10c5.2,0,9.5-4,10-9.2C21.4,13.5,20.6,13.9,19.8,14z M4,13h3c0.1,2.4,0.6,4.6,1.4,6.2C6.1,18,4.4,15.7,4,13z M7,11H4c0.3-2.7,2-5,4.4-6.2C7.6,6.5,7.1,8.6,7,11z M12,20c-1.1,0-2.8-2.7-3-7h5.9C14.7,17.3,13.1,20,12,20z" />
  </svg>
);

const MenuIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M20,7H4C2.9,7,2,6.1,2,5s0.9-2,2-2h16c1.1,0,2,0.9,2,2S21.1,7,20,7z" />
    <path d="M20,21H4c-1.1,0-2-0.9-2-2s0.9-2,2-2h16c1.1,0,2,0.9,2,2S21.1,21,20,21z" />
    <path d="M20,14H4c-1.1,0-2-0.9-2-2s0.9-2,2-2h16c1.1,0,2,0.9,2,2S21.1,14,20,14z" opacity=".35" />
  </svg>
);

const MessageIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M22,16c0,1.7-1.3,3-3,3h-9c-0.6,0-1.2,0.2-1.8,0.6l-2.8,2c-1.4,1-3.4,0-3.4-1.7V6c0-1.7,1.3-3,3-3h14c1.7,0,3,1.3,3,3V16z" opacity=".35" />
    <circle cx="12" cy="11" r="1.5" /><circle cx="17" cy="11" r="1.5" /><circle cx="7" cy="11" r="1.5" />
  </svg>
);

const MoreVerticalIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="5" r="1" fill="currentColor" /><circle cx="12" cy="19" r="1" fill="currentColor" />
  </svg>
);

const PencilIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M20,4c-1.3-1.3-3.5-1.3-4.8,0l-11,11c-0.3,0.3-0.5,0.7-0.6,1.1L3,19.7c-0.1,0.8,0.5,1.4,1.3,1.3l3.5-0.6c0.4-0.1,0.8-0.3,1.1-0.6L20,8.8C21.3,7.4,21.3,5.3,20,4z" opacity=".35" />
    <polygon points="13.1,6.1 17.8,10.9 19.9,8.9 15,4.2" />
    <path d="M3.4,17.5L3,19.7c-0.1,0.8,0.5,1.4,1.3,1.3l2.2-0.4L3.4,17.5z" />
  </svg>
);

const PlusIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 5v14" /><path d="M5 12h14" />
  </svg>
);

const PlusCircleIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <circle cx="12" cy="12" r="10" opacity=".35" />
    <path d="M12 8v8M8 12h8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const RefreshIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
    <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
    <path d="M16 16h5v5" />
  </svg>
);

const ReplyIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 17 4 12 9 7" /><path d="M20 18v-2a4 4 0 0 0-4-4H4" />
  </svg>
);

const SaveIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M18,21H6c-1.657,0-3-1.343-3-3V6c0-1.657,1.343-3,3-3h10.757c0.796,0,1.559,0.316,2.121,0.879l1.243,1.243C20.684,5.684,21,6.447,21,7.243V18C21,19.657,19.657,21,18,21z" opacity=".35" />
    <path d="M15,3L15,3c-0.552,0-1,0.448-1,1v2c0,0.552-0.448,1-1,1h0c-0.552,0-1-0.448-1-1V4c0-0.552-0.448-1-1-1H9C8.448,3,8,3.448,8,4v4c0,0.552,0.448,1,1,1h6c0.552,0,1-0.448,1-1V4C16,3.448,15.552,3,15,3z" />
    <path d="M18,14c0-1.105-0.895-2-2-2H8c-1.105,0-2,0.895-2,2v7h12V14z" />
  </svg>
);

const ScaleIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
    <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
    <path d="M7 21h10" /><path d="M12 3v18" /><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2" />
  </svg>
);

const SearchIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M21.4,18.6c-0.3-0.3-1.9-1.9-2.8-2.8c-0.7,1.1-1.7,2.1-2.8,2.8c0.9,0.9,2.5,2.5,2.8,2.8c0.8,0.8,2,0.8,2.8,0C22.2,20.6,22.2,19.4,21.4,18.6z" />
    <path d="M11,2c5,0,9,4,9,9c0,1.8-0.5,3.4-1.4,4.8l-0.3,2.5l-2.5,0.3c-1.4,0.9-3.1,1.5-4.9,1.5c-5,0-9-4-9-9S6,2,11,2z" opacity=".35" />
  </svg>
);

const SendIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M20.779,13.976l-14.319,7.16C4.87,21.931,3,20.775,3,18.998V5.002c0-1.777,1.87-2.933,3.459-2.138l14.319,7.16C22.407,10.838,22.407,13.162,20.779,13.976z" opacity=".35" />
    <path d="M15.425,12.67L3,15l-1.252-1.252c-0.965-0.965-0.965-2.531,0-3.496L3,9l12.425,2.33C16.167,11.469,16.167,12.531,15.425,12.67z" />
  </svg>
);

const SettingsIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M12,8c-2.2,0-4,1.8-4,4s1.8,4,4,4s4-1.8,4-4S14.2,8,12,8z" />
    <path d="M16,18.9c0.7-0.4,1.5-0.4,2.1-0.2c0.6,0.2,1.2,0,1.6-0.4c0.7-0.8,1.2-1.8,1.6-2.8c0.2-0.6,0-1.2-0.5-1.6C20.3,13.4,20,12.8,20,12s0.3-1.4,0.9-1.9c0.5-0.4,0.7-1.1,0.5-1.6c-0.4-1-0.9-2-1.6-2.8c-0.4-0.5-1-0.6-1.6-0.4c-0.7,0.3-1.5,0.2-2.1-0.2c-0.7-0.4-1.1-1.1-1.2-1.8c-0.1-0.6-0.6-1.1-1.1-1.2C13.1,2,12.6,2,12,2s-1.1,0-1.6,0.1C9.8,2.2,9.3,2.7,9.2,3.3C9.1,4,8.7,4.7,8,5.1C7.3,5.5,6.5,5.5,5.9,5.2C5.3,5,4.7,5.2,4.3,5.7C3.6,6.5,3,7.4,2.7,8.5c-0.2,0.6,0,1.2,0.5,1.6C3.7,10.6,4,11.2,4,12s-0.3,1.4-0.9,1.9c-0.5,0.4-0.7,1.1-0.5,1.6c0.4,1,0.9,2,1.6,2.8c0.4,0.5,1,0.6,1.6,0.4c0.7-0.3,1.5-0.2,2.1,0.2c0.7,0.4,1.1,1.1,1.2,1.8c0.1,0.6,0.6,1.1,1.1,1.2C10.9,22,11.4,22,12,22s1.1,0,1.6-0.1c0.6-0.1,1.1-0.6,1.1-1.2C14.9,20,15.3,19.3,16,18.9z" opacity=".35" />
  </svg>
);

const Share2Icon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
    <line x1="8.59" x2="15.42" y1="13.51" y2="17.49" /><line x1="15.41" x2="8.59" y1="6.51" y2="10.49" />
  </svg>
);

const ShieldIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M21.947,7.974c0.057-1.01-0.652-1.937-1.651-2.102C16.145,5.189,16.464,2,12,2S7.855,5.189,3.704,5.872C2.705,6.036,1.996,6.963,2.053,7.974C2.481,15.604,5.534,19.229,12,22C18.466,19.229,21.519,15.604,21.947,7.974z" opacity=".35" />
    <circle cx="12" cy="9" r="2" />
    <path d="M9.5,13h5c0.828,0,1.5,0.672,1.5,1.5l0,0c0,0.828-0.672,1.5-1.5,1.5h-5C8.672,16,8,15.328,8,14.5l0,0C8,13.672,8.672,13,9.5,13z" />
  </svg>
);

const SlidersIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M7.2,18C7.1,18.3,7,18.7,7,19s0.1,0.7,0.2,1H4c-0.6,0-1-0.4-1-1s0.4-1,1-1H7.2z" />
    <path d="M21,19c0,0.6-0.4,1-1,1h-7.2c0.1-0.3,0.2-0.7,0.2-1s-0.1-0.7-0.2-1H20C20.6,18,21,18.4,21,19z" />
    <circle cx="10" cy="19" r="3" opacity=".35" />
    <path d="M12.2,11c-0.1,0.3-0.2,0.7-0.2,1s0.1,0.7,0.2,1H4c-0.6,0-1-0.4-1-1s0.4-1,1-1H12.2z" />
    <path d="M21,12c0,0.6-0.4,1-1,1h-2.2c0.1-0.3,0.2-0.7,0.2-1s-0.1-0.7-0.2-1H20C20.6,11,21,11.4,21,12z" />
    <circle cx="15" cy="12" r="3" opacity=".35" />
    <g><path d="M7.2,4C7.1,4.3,7,4.7,7,5s0.1,0.7,0.2,1H4C3.4,6,3,5.6,3,5s0.4-1,1-1H7.2z" /><path d="M21,5c0,0.6-0.4,1-1,1h-7.2C12.9,5.7,13,5.3,13,5s-0.1-0.7-0.2-1H20C20.6,4,21,4.4,21,5z" /></g>
    <g><circle cx="10" cy="5" r="3" opacity=".35" /></g>
  </svg>
);

const SparklesIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M18.673,13.092l0.051-0.081l-0.003-0.007C18.894,12.708,19,12.368,19,12c0-0.974-0.697-1.783-1.619-1.962L14,9V4c0-1.105-0.895-2-2-2c-0.712,0-1.333,0.375-1.688,0.936l-0.005-0.001l-4.944,7.921C5.136,11.18,5,11.573,5,12c0,0.91,0.611,1.669,1.442,1.911l0.002,0.006L10,15v5c0,1.105,0.895,2,2,2c0.773,0,1.436-0.444,1.769-1.086l4.88-7.785C18.658,13.117,18.665,13.104,18.673,13.092z" opacity=".35" />
    <circle cx="2" cy="12" r="1" />
    <path d="M4.293,6.707C4.488,6.902,4.744,7,5,7s0.512-0.098,0.707-0.293c0.391-0.391,0.391-1.023,0-1.414l-2-2c-0.391-0.391-1.023-0.391-1.414,0s-0.391,1.023,0,1.414L4.293,6.707z" />
    <path d="M4.293,17.293l-2,2c-0.391,0.391-0.391,1.023,0,1.414C2.488,20.902,2.744,21,3,21s0.512-0.098,0.707-0.293l2-2c0.391-0.391,0.391-1.023,0-1.414S4.684,16.902,4.293,17.293z" />
    <g>
      <circle cx="22" cy="12" r="1" />
      <path d="M19.707,17.293c-0.391-0.391-1.023-0.391-1.414,0s-0.391,1.023,0,1.414l2,2C20.488,20.902,20.744,21,21,21s0.512-0.098,0.707-0.293c0.391-0.391,0.391-1.023,0-1.414L19.707,17.293z" />
      <path d="M19.707,3.293c-0.391-0.391-1.023-0.391-1.414,0l-2,2c-0.391,0.391-0.391,1.023,0,1.414C16.488,6.902,16.744,7,17,7s0.512-0.098,0.707-0.293l2-2C20.098,4.316,20.098,3.684,19.707,3.293z" />
    </g>
  </svg>
);

const TicketIcon: IconComponent = (props) => (
  <svg {...base} {...props} fillRule="evenodd" clipRule="evenodd">
    <path d="M5,4C3.343,4,2,5.343,2,7v2.184C3.163,9.597,4,10.696,4,12s-0.837,2.403-2,2.816V17c0,1.657,1.343,3,3,3h12V4H5z" opacity=".35" />
    <path d="M22,17v-2.184c-1.163-0.413-2-1.512-2-2.816s0.837-2.403,2-2.816V7c0-1.657-1.343-3-3-3h-2v16h2C20.657,20,22,18.657,22,17z" />
    <path fillRule="evenodd" d="M9.783,8.467c0.098-0.184,0.289-0.299,0.497-0.299s0.4,0.115,0.497,0.299l0.944,1.78c0.011,0.021,0.026,0.038,0.045,0.052c0.019,0.014,0.041,0.023,0.064,0.027l1.984,0.348c0.205,0.036,0.374,0.182,0.438,0.381c0.064,0.198,0.014,0.416-0.131,0.566l-1.401,1.448c-0.016,0.017-0.028,0.037-0.036,0.059c-0.007,0.022-0.009,0.046-0.006,0.069l0.282,1.995c0.029,0.206-0.058,0.412-0.226,0.535c-0.169,0.123-0.391,0.142-0.578,0.05l-1.809-0.885c-0.021-0.01-0.044-0.016-0.067-0.016s-0.046,0.005-0.067,0.015l-1.809,0.885c-0.187,0.092-0.41,0.072-0.578-0.05c-0.169-0.123-0.256-0.328-0.226-0.535l0.282-1.995c0.003-0.023,0.001-0.047-0.006-0.069c-0.007-0.022-0.019-0.043-0.036-0.059l-1.401-1.448c-0.145-0.15-0.195-0.367-0.131-0.566c0.064-0.198,0.233-0.344,0.438-0.381l1.984-0.348c0.023-0.004,0.045-0.013,0.064-0.027c0.019-0.014,0.034-0.031,0.045-0.052L9.783,8.467z" clipRule="evenodd" />
  </svg>
);

const TagIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" /><circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />
  </svg>
);

const ThumbsDownIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 14V2" /><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22h0a3.13 3.13 0 0 1-3-3.88Z" />
  </svg>
);

const ThumbsUpIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 10v12" /><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2h0a3.13 3.13 0 0 1 3 3.88Z" />
  </svg>
);

const TrashIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M15.4,22H8.6c-1.5,0-2.8-1.1-3-2.6L4.1,6.8C4,6.4,4.4,6,4.8,6h14.5c0.4,0,0.7,0.4,0.7,0.8l-1.6,12.6C18.1,20.9,16.9,22,15.4,22z" opacity=".35" />
    <path d="M16,4H8V3c0-0.6,0.4-1,1-1h6c0.6,0,1,0.4,1,1V4z" />
    <path d="M19,3C18.4,3,5.6,3,5,3C3.9,3,3,3.9,3,5s0.9,2,2,2c0.6,0,13.4,0,14,0c1.1,0,2-0.9,2-2S20.1,3,19,3z" />
  </svg>
);

const TrendingUpIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" /><polyline points="16 7 22 7 22 13" />
  </svg>
);

const UploadIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M6,3h12c1.7,0,3,1.3,3,3v12c0,1.7-1.3,3-3,3H6c-1.7,0-3-1.3-3-3V6C3,4.3,4.3,3,6,3z" opacity=".35" />
    <path d="M16.1,12c0.8,0,1.2-0.9,0.6-1.5l-3.9-3.9c-0.5-0.5-1.3-0.5-1.8,0l-3.9,3.9C6.7,11.1,7.1,12,7.9,12H16.1z" />
    <line x1="12" x2="12" y1="20.6" y2="8.9" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeMiterlimit="10" strokeWidth="4" />
  </svg>
);

const UserIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <rect width="10" height="4" x="7" y="15" opacity=".35" />
    <circle cx="12" cy="7" r="5" opacity=".35" />
    <path d="M20.943,17.406C20.67,15.981,19.343,15,17.892,15h-1.915c-0.913,1.208-2.347,2-3.977,2s-3.065-0.792-3.977-2H7.001c-2.344,0-3.671,0.981-3.944,2.406C2.689,19.323,4.149,21,6,21h12C19.851,21,21.311,19.323,20.943,17.406z" />
  </svg>
);

const UserCheckIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><polyline points="16 11 18 13 22 9" />
  </svg>
);

const UserPlusIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><line x1="19" x2="19" y1="8" y2="14" /><line x1="22" x2="16" y1="11" y2="11" />
  </svg>
);

const UserMinusIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><line x1="22" x2="16" y1="11" y2="11" />
  </svg>
);

const UserXIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><line x1="17" x2="22" y1="8" y2="13" /><line x1="22" x2="17" y1="8" y2="13" />
  </svg>
);

const UsersIcon: IconComponent = (props) => (
  <svg {...base} {...props}>
    <path d="M15.5,13h-7C6.567,13,5,14.567,5,16.5S6.567,20,8.5,20h7c1.933,0,3.5-1.567,3.5-3.5S17.433,13,15.5,13z" />
    <path d="M20.5,15h-17C2.119,15,1,16.119,1,17.5S2.119,20,3.5,20h17c1.381,0,2.5-1.119,2.5-2.5S21.881,15,20.5,15z" opacity=".35" />
    <circle cx="12" cy="7" r="4" opacity=".35" /><circle cx="20" cy="9" r="3" opacity=".35" /><circle cx="4" cy="9" r="3" opacity=".35" />
  </svg>
);

const QrCodeIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <rect width="5" height="5" x="3" y="3" /><rect width="5" height="5" x="16" y="3" /><rect width="5" height="5" x="3" y="16" />
    <path d="M21 16h-3a2 2 0 0 0-2 2v3" /><path d="M21 21v.01" /><path d="M12 7v3a2 2 0 0 1-2 2H7" /><path d="M3 12h.01" /><path d="M12 3h.01" /><path d="M12 16v.01" /><path d="M16 12h1" /><path d="M21 12v.01" /><path d="M12 21v-1" />
  </svg>
);

const XIcon: IconComponent = (props) => (
  <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 6 6 18" /><path d="m6 6 12 12" />
  </svg>
);

// ── registry ─────────────────────────────────────────────────────────

export const iconRegistry = {
  alertTriangle: AlertTriangleIcon,
  arrowLeft: ArrowLeftIcon,
  arrowRight: ArrowRightIcon,
  atSign: AtSignIcon,
  ban: BanIcon,
  bell: BellIcon,
  bookOpen: BookOpenIcon,
  building: BuildingIcon,
  calendar: CalendarIcon,
  calendarX: CalendarXIcon,
  check: CheckIcon,
  chevronDown: ChevronDownIcon,
  chevronRight: ChevronRightIcon,
  clock: ClockIcon,
  comment: CommentIcon,
  cookie: CookieIcon,
  crown: CrownIcon,
  database: DatabaseIcon,
  download: DownloadIcon,
  event: EventIcon,
  eventAccepted: EventAcceptedIcon,
  eye: EyeIcon,
  fileText: FileTextIcon,
  flag: FlagIcon,
  globe: GlobeIcon,
  image: ImageIcon,
  home: HomeIcon,
  heart: HeartIcon,
  info: InfoIcon,
  link: LinkIcon,
  loader: LoaderIcon,
  lock: LockIcon,
  login: LoginIcon,
  logout: LogoutIcon,
  mail: MailIcon,
  mailRead: MailReadIcon,
  mapPin: MapPinIcon,
  menu: MenuIcon,
  message: MessageIcon,
  moreVertical: MoreVerticalIcon,
  pencil: PencilIcon,
  plus: PlusIcon,
  plusCircle: PlusCircleIcon,
  qrCode: QrCodeIcon,
  recommend: SparklesIcon,
  refresh: RefreshIcon,
  reply: ReplyIcon,
  save: SaveIcon,
  scale: ScaleIcon,
  search: SearchIcon,
  send: SendIcon,
  settings: SettingsIcon,
  share: Share2Icon,
  shield: ShieldIcon,
  sliders: SlidersIcon,
  sparkles: SparklesIcon,
  tag: TagIcon,
  thumbsDown: ThumbsDownIcon,
  thumbsUp: ThumbsUpIcon,
  ticket: TicketIcon,
  trash: TrashIcon,
  trendingUp: TrendingUpIcon,
  upload: UploadIcon,
  user: UserIcon,
  userCheck: UserCheckIcon,
  userMinus: UserMinusIcon,
  userPlus: UserPlusIcon,
  userX: UserXIcon,
  users: UsersIcon,
  x: XIcon,
} as const satisfies Record<string, IconComponent>;

export type DSIconName = keyof typeof iconRegistry;
