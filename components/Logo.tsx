import { useId } from "react";

/** Keelscore mark: a hull on the waterline, score bars as sails, a ballast keel below. */
export function LogoMark({ size = 32, className = "" }: { size?: number; className?: string }) {
  const raw = useId().replace(/:/g, "");
  const id = (s: string) => `${s}-${raw}`;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} role="img" aria-label="Keelscore">
      <defs>
        <linearGradient id={id("tile")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#10263D" />
          <stop offset="1" stopColor="#0A1624" />
        </linearGradient>
        <linearGradient id={id("sea")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2FB8A6" stopOpacity=".55" />
          <stop offset="1" stopColor="#2FB8A6" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id("keel")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F6C25B" />
          <stop offset="1" stopColor="#E39A1E" />
        </linearGradient>
        <clipPath id={id("clip")}>
          <rect width="64" height="64" rx="15" />
        </clipPath>
      </defs>
      <rect width="64" height="64" rx="15" fill={`url(#${id("tile")})`} />
      <rect x="0" y="35" width="64" height="29" fill={`url(#${id("sea")})`} clipPath={`url(#${id("clip")})`} />
      <rect className="logo-bar b1" x="21" y="21" width="5" height="8" rx="1.5" fill="#F4F1E8" opacity=".55" />
      <rect className="logo-bar b2" x="29.5" y="16" width="5" height="13" rx="1.5" fill="#F4F1E8" opacity=".8" />
      <rect className="logo-bar b3" x="38" y="11" width="5" height="18" rx="1.5" fill="#F4F1E8" />
      <path
        d="M6 35.5c4 0 4-1.6 8-1.6s4 1.6 8 1.6 4-1.6 8-1.6 4 1.6 8 1.6 4-1.6 8-1.6 4 1.6 8 1.6 4-1.6 4-1.6"
        fill="none"
        stroke="#3FD0BC"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M12 31h40l-6.5 8.5h-27z" fill="#F4F1E8" />
      <path d="M29.6 39.5h4.8l-1 10.2h-2.8z" fill={`url(#${id("keel")})`} />
      <ellipse cx="32" cy="51.2" rx="5.2" ry="2.6" fill={`url(#${id("keel")})`} />
    </svg>
  );
}
