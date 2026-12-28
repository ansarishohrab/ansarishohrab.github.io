import "./Icon.scss";

// Local inline icons (no external CDN dependency).
const paths = {
  "bx-current-location": (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
      <circle cx="12" cy="12" r="7" />
    </>
  ),
  "bx-calendar": (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  "bx-phone": (
    <path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
  ),
  "bx-envelope": (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  "bxl-instagram": (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
    </>
  ),
  "bxl-github": (
    <path d="M12 3a9 9 0 0 0-2.8 17.5c.4.1.6-.2.6-.4v-1.5c-2.5.5-3-1.2-3-1.2-.4-1-1-1.3-1-1.3-.8-.6.1-.6.1-.6.9.1 1.4.9 1.4.9.8 1.4 2.1 1 2.6.8.1-.6.3-1 .6-1.2-2-.2-4.1-1-4.1-4.4 0-1 .3-1.8.9-2.4-.1-.2-.4-1.1.1-2.3 0 0 .7-.2 2.4.9a8.3 8.3 0 0 1 4.4 0c1.7-1.1 2.4-.9 2.4-.9.5 1.2.2 2.1.1 2.3.6.6.9 1.4.9 2.4 0 3.4-2.1 4.2-4.1 4.4.3.3.6.8.6 1.7v2.5c0 .2.2.5.6.4A9 9 0 0 0 12 3z" />
  ),
  "bxl-linkedin": (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M8 11v5M8 8v.1M12 16v-5m0 2.5c0-1.4 1-2.5 2.4-2.5S17 12.1 17 13.5V16" />
    </>
  ),
  "bx-chevron-down": <path d="m6 9 6 6 6-6" />,
  "bx-download": <path d="M12 3v12m0 0 4-4m-4 4-4-4M4 19h16" />,
  "bx-briefcase": (
    <>
      <rect x="3" y="8" width="18" height="12" rx="2" />
      <path d="M9 8V6a3 3 0 0 1 3-3v0a3 3 0 0 1 3 3v2M3 13h18" />
    </>
  ),
  "bx-book-open": (
    <path d="M12 6c-2-1.5-4.5-2-8-2v14c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2V4c-3.5 0-6 .5-8 2zm0 0v14" />
  ),
  "bx-sun": (<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>),
  "bx-moon": <path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a7 7 0 0 0 9.5 9.5z" />,
  "bx-menu": <path d="M4 7h16M4 12h16M4 17h16" />,
  "bx-x": <path d="M6 6l12 12M18 6L6 18" />,
  "bx-arrow-right": <path d="M4 12h15m0 0-6-6m6 6-6 6" />,
  "bx-external": (<><path d="M14 4h6v6M20 4l-9 9" /><path d="M19 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h6" /></>),
  "bx-check": <path d="m5 12.5 4.5 4.5L19 7.5" />,
  "bx-send": (<><path d="M21 3 10 14M21 3l-7 18-4-7-7-4 18-7z" /></>),
  "bx-door-open": (
    <>
      <path d="M14 3H6a1 1 0 0 0-1 1v16h14V4a1 1 0 0 0-1-1h-4z" />
      <path d="M14 3l6 2v15h-6M11 12h.1" />
    </>
  ),
};

const Icon = ({ name, className = "" }) => {
  const key = (name || "").split(" ").find((part) => paths[part]);
  if (!key) return null;
  return (
    <svg
      className={`local-icon ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[key]}
    </svg>
  );
};

export default Icon;
