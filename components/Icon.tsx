import type { ReactNode } from "react";

/** Small original line icons. All draw on a 24 by 24 grid in the current text colour. */
const PATHS: Record<string, ReactNode> = {
  // navigation and actions
  check: <><circle cx="12" cy="12" r="8.5" /><path d="M8 12.4l2.8 2.8L16 9.6" /></>,
  search: <><circle cx="11" cy="11" r="6.3" /><path d="M15.8 15.8l4.2 4.2" /></>,
  clipboard: <><rect x="5" y="4.5" width="14" height="16" rx="2" /><path d="M9 4.5V3.5h6v1M8.5 10h7M8.5 13.5h7M8.5 17h4" /></>,
  chat: <><path d="M4 5.5h16v11H10l-4.5 3.5v-3.5H4z" /><path d="M8 10h8M8 13h5" /></>,
  user: <><circle cx="12" cy="8.2" r="3.7" /><path d="M5 20c.8-3.8 3.5-5.8 7-5.800s6.2 2 7 5.8" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  filter: <><path d="M4 7h8M18 7h2M4 17h2M12 17h8" /><circle cx="15" cy="7" r="2.2" /><circle cx="9" cy="17" r="2.2" /></>,
  map: <><path d="M3.5 6.500l5.5-2 6 2 5.5-2v13l-5.5 2-6-2-5.5 2z" /><path d="M9 4.500v13M15 6.500v13" /></>,
  list: <path d="M9 6.500h11M9 12h11M9 17.500h11M4.5 6.500h.01M4.5 12h.01M4.5 17.500h.01" />,
  pin: <><path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 0 0-13 0c0 5.4 6.5 11 6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>,
  calendar: <><rect x="4" y="5.5" width="16" height="14.5" rx="2" /><path d="M4 10h16M8.5 3.500v4M15.5 3.500v4" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.500V12l3 2" /></>,
  chevronRight: <path d="M9.5 6l6 6-6 6" />,
  chevronDown: <path d="M6 9.500l6 6 6-6" />,
  arrowRight: <path d="M5 12h14M13 6l6 6-6 6" />,
  arrowLeft: <path d="M19 12H5M11 6l-6 6 6 6" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  backspace: <><path d="M9 6h10a1.5 1.5 0 0 1 1.5 1.500v9A1.5 1.5 0 0 1 19 18H9l-5.5-6z" /><path d="M12.5 9.500l5 5M17.5 9.500l-5 5" /></>,
  globe: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.500c2.5 2.6 3.5 5.5 3.5 8.500s-1 5.9-3.5 8.500c-2.5-2.6-3.5-5.5-3.5-8.500s1-5.9 3.5-8.500z" /></>,
  laptop: <><rect x="5" y="5.5" width="14" height="10" rx="1.5" /><path d="M3 19h18" /></>,
  house: <><path d="M4 11l8-6.5 8 6.500v8.500H4z" /><path d="M10 19.500v-5h4v5" /></>,
  tag: <><path d="M3.5 12.500V4.500h8l9 9-8 8z" /><circle cx="8" cy="9" r="1.2" /></>,
  note: <><path d="M5 4h14v12l-4 4H5z" /><path d="M15 20v-4h4M8.5 9h7M8.5 12.500h4" /></>,
  bell: <><path d="M6 17.500V11a6 6 0 0 1 12 0v6.500l1.5 1.500h-15z" /><path d="M10 21h4" /></>,
  card: <><rect x="3.5" y="6" width="17" height="12" rx="2" /><path d="M3.5 10.500h17M7 15h3" /></>,
  inbox: <><path d="M4 13l2.5-7h11L20 13v6H4z" /><path d="M4 13h4.500l1 2.500h5l1-2.500H20" /></>,
  // categories, same ids as lib/reference.ts
  moving: <><path d="M4 8l8-4 8 4v9l-8 4-8-4z" /><path d="M4 8l8 4 8-4M12 12v9" /></>,
  cleaning: <><path d="M8.5 21h7V11h-7z" /><path d="M9.5 11V8h5.500l2-2.5" /><path d="M18.5 9h.01M20 11.500h.01M18.5 14h.01" /></>,
  aircon: <><rect x="3" y="5" width="18" height="7" rx="2" /><path d="M7 15.500c0 1.5-1 2-1 3.500M12 15.500c0 1.5-1 2-1 3.500M17 15.500c0 1.5-1 2-1 3.5" /></>,
  handyman: <path d="M15 4.500a4.5 4.5 0 0 0-4.2 6L4.5 16.800a2 2 0 0 0 2.8 2.800l6.2-6.300a4.5 4.5 0 0 0 6-4.300l-2.8 2.8-2.7-.7-.7-2.700z" />,
  assembly: <path d="M5 3.500v17M19 3.500v17M5 8.500h14M5 14.500h14M8 8.500V6M8 14.500V12" />,
  delivery: <><path d="M5 8h14l-1 12H6z" /><path d="M9 8V6.500a3 3 0 0 1 6 0V8" /></>,
  tutoring: <><path d="M3.5 5.500c3-1 5.5-.8 8.5 1 3-1.8 5.5-2 8.5-1v13c-3-1-5.5-.8-8.5 1-3-1.8-5.5-2-8.5-1z" /><path d="M12 6.500v13" /></>,
  pets: <><circle cx="6.5" cy="11" r="1.7" /><circle cx="10" cy="6.8" r="1.7" /><circle cx="14.5" cy="6.8" r="1.7" /><circle cx="18" cy="11" r="1.7" /><path d="M12.2 12c-2.7 0-5 3-4.5 5.2.4 1.6 2 1.8 4.5 1.3 2.5.5 4.1.3 4.5-1.3.5-2.2-1.8-5.2-4.5-5.200z" /></>,
  photo: <><path d="M4 8h3l1.5-2.500h7L17 8h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></>,
  design: <><path d="M4 20l1-4L16.5 4.5 20 8 8.5 19.500z" /><path d="M14 7l3.5 3.5" /></>,
  tech: <><rect x="6.5" y="3.5" width="11" height="17" rx="2" /><path d="M11 17.500h2" /></>,
  admin: <><path d="M7 3.500h7l4 4v13H7z" /><path d="M14 3.500v4h4M10 12h5M10 15.500h5" /></>,
  gardening: <><path d="M12 21v-9" /><path d="M12 12C12 8 9 6 5.5 6c0 3.5 2 6 6.5 6z" /><path d="M12 14c0-3.5 2.5-6 6.5-6 0 3.5-2.5 6-6.5 6z" /></>,
  events: <><ellipse cx="12" cy="9.5" rx="5.5" ry="6.5" /><path d="M12 16v5M10.5 16l1.5 1 1.5-1" /></>,
  fitness: <path d="M3.5 9.500v5M6.5 7.500v9M17.5 7.500v9M20.5 9.500v5M6.5 12h11" />,
};

export type IconName = keyof typeof PATHS;

export default function Icon({ name, size = 24, className }: { name: string; size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {PATHS[name] ?? PATHS.check}
    </svg>
  );
}
