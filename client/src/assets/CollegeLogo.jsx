/**
 * Reusable Academic Crest / College Logo SVG component
 */
export default function CollegeLogo({ size = 44, light = false }) {
  const primary = light ? '#ffffff' : '#0b1f3b';
  const accent = light ? '#60a5fa' : '#2563eb';
  const fillBg = light ? 'rgba(255, 255, 255, 0.12)' : '#eff6ff';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="National Institute of Technology & Science Emblem"
    >
      <path
        d="M32 4L8 14V30C8 45.5 18.2 57.6 32 61C45.8 57.6 56 45.5 56 30V14L32 4Z"
        fill={fillBg}
        stroke={primary}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M32 14L17 21L32 28L47 21L32 14Z"
        fill={accent}
      />
      <path
        d="M21 25V34C21 38.5 25.8 42 32 42C38.2 42 43 38.5 43 34V25"
        stroke={primary}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M47 21V33"
        stroke={accent}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="47" cy="35" r="2.2" fill={accent} />
      <path
        d="M24 49H40"
        stroke={primary}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
