export function PalmLogoMark({ className = "size-6" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pp-brand-mark relative inline-flex shrink-0 items-center justify-center rounded-[7px] text-inverse ${className}`}
    >
      <svg
        viewBox="0 0 20 20"
        fill="none"
        className="size-[64%] drop-shadow-[0_1px_1px_rgba(0,0,0,0.16)]"
      >
        <path
          d="M5.75 15.5V4.5H10.85C13.14 4.5 15 6.22 15 8.35C15 10.48 13.14 12.2 10.85 12.2H5.75"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M8.8 8.35H10.9"
          stroke="currentColor"
          strokeOpacity="0.55"
          strokeWidth="1.65"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
