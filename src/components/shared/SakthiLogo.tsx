export function SakthiLogo({
  className = "h-8 w-8",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Sri Sakthi Kumar M Logo"
    >
      <rect width="40" height="40" rx="11" fill="#141517" />
      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        rx="10"
        stroke="#CEE49F"
        strokeOpacity="0.35"
        strokeWidth="1.25"
      />
      {/* Architectural 'S' */}
      <path
        d="M17.5 13.2C17.5 11.7 16.1 10.8 14.1 10.8C11.9 10.8 10.4 11.9 10.4 13.6C10.4 15.5 12.1 16.4 14.4 17.2C16.9 18.1 18.3 19.2 18.3 21.6C18.3 24 16.4 25.5 13.9 25.5C11.4 25.5 9.8 24.3 9.7 22.4"
        stroke="#FAF8F4"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Vertical Spine + Precision Lime 'K' */}
      <path
        d="M22.2 10.8V29.2"
        stroke="#FAF8F4"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M29.6 11.2L22.8 18.8L30.2 28.8"
        stroke="#CEE49F"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Studio Signature Dot */}
      <circle cx="30.6" cy="9.4" r="2.1" fill="#CEE49F" />
    </svg>
  );
}
