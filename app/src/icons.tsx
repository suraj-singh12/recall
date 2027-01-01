import type { ReactNode } from "react";
const paths = {
  today: (
    <>
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M8 3v4M16 3v4M4 9h16M8 13h2m4 0h2m-8 4h2" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 4 4" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  grid: (
    <>
      <rect x="4" y="4" width="6" height="6" rx="1" />
      <rect x="14" y="4" width="6" height="6" rx="1" />
      <rect x="4" y="14" width="6" height="6" rx="1" />
      <rect x="14" y="14" width="6" height="6" rx="1" />
    </>
  ),
  list: <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />,
  lock: (
    <>
      <rect x="5" y="10" width="14" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2" />
    </>
  ),
  chev: <path d="m9 6 6 6-6 6" />,
  left: <path d="m15 6-6 6 6 6" />,
  right: <path d="m9 6 6 6-6 6" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  link: (
    <path
      d="m10 14 4-4M8.6 16.9l-1.7 1.7a3.6 3.6 0 0 1-5-5l4-4a3.6 3.6 0 0 1 5-.1M15.4 7.1l1.7-1.7a3.6 3.6 0 0 1 5 5l-4 4a3.6 3.6 0 0 1-5 .1"
      transform="translate(0 0) scale(.96)"
    />
  ),
  note: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M8 8h8m-8 4h8m-8 4h4" />
    </>
  ),
  photo: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="8" cy="9" r="2" />
      <path d="m3 17 5-4 4 3 4-6 5 5" />
    </>
  ),
  voice: <path d="M3 10v4m4-7v10m5-14v18m5-14v10m4-7v4" />,
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M10 3h4l.7 3 2 .9 2.6-1.4 2 3.5-2.1 2.2v1.6l2.1 2.2-2 3.5-2.6-1.4-2 .9-.7 3h-4l-.7-3-2-.9-2.6 1.4-2-3.5 2.1-2.2v-1.6L2.7 9l2-3.5 2.6 1.4 2-.9.7-3z" />
    </>
  ),
  file: <path d="M5 3h9l5 5v13H5zM14 3v6h5M8 13h8m-8 4h6" />,
  check: <path d="m5 12 4 4 10-10" />,
} satisfies Record<string, ReactNode>;
export type IconName = keyof typeof paths;
export function Icon({ name }: { name: IconName }) {
  return (
    <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
      {paths[name]}
    </svg>
  );
}
export function Brand() {
  return (
    <strong className="brand">
      <span className="mark">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="4" />
          <path d="M12 4v4m8 4h-4" />
        </svg>
      </span>
      Recall
    </strong>
  );
}
