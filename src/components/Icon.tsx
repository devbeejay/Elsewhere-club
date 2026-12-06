import type { ReactNode } from "react";

const shapes = {
  pace: (
    <>
      <path d="M3 18h5c5 0 2-11 8-11h5" />
      <path d="M18 4l3 3-3 3" />
    </>
  ),
  group: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c0-4 2.9-6.5 6.5-6.5s6.5 2.5 6.5 6.5" />
      <path d="M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.2c2.2.9 3.5 3 3.500 5.800" />
    </>
  ),
  person: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5c0-4.5 3.3-7 7.5-7s7.5 2.5 7.5 7" />
    </>
  ),
  bed: <path d="M3 19v-6h18v6M3 16.500h18M5 13V6h14v7M8.500 13v-3h7v3" />,
  bookmark: <path d="M6 4h12v16l-6-4.5L6 20z" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  back: <path d="M19 12H5M11 6l-6 6 6 6" />,
  check: <path d="M5 12.500l4.500 4.500L19 7" />,
  minus: <path d="M6 12h12" />,
  plus: <path d="M6 12h12M12 6v12" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  filters: (
    <>
      <path d="M4 8h9M19 8h1M4 16h1M11 16h9" />
      <circle cx="16" cy="8" r="3" />
      <circle cx="8" cy="16" r="3" />
    </>
  ),
  alert: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.500v5M12 16.200v.1" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof shapes;

interface IconProps {
  name: IconName;
  size?: number;
  stroke?: number;
  filled?: boolean;
  className?: string;
}

/** Always decorative. The control or text beside it carries the meaning. */
export function Icon({ name, size = 24, stroke = 1.75, filled = false, className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flex: "none" }}
    >
      {shapes[name]}
    </svg>
  );
}
