import Link from "next/link";

type FreshCartLogoProps = {
  className?: string;
  iconClassName?: string;
  textClassName?: string;
};

export function FreshCartLogo({
  className = "",
  iconClassName = "",
  textClassName = "",
}: FreshCartLogoProps) {
  return (
    <Link
      aria-label="FreshCart home"
      className={`inline-flex shrink-0 items-center gap-2.5 ${className}`}
      href="/"
    >
      <svg
        aria-hidden="true"
        className={`h-9 w-10 text-brand-600 ${iconClassName}`}
        fill="none"
        viewBox="0 0 40 36"
      >
        <path
          d="M3 4h4l3.1 19h22L37 9H8.2"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.5"
        />
        <path
          d="M12 27h18M15 31h.1M29 31h.1M15 9l2 10M23 9l.5 10M31 9l-2 10"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="2"
        />
        <path
          d="M17 3c1.7 0 3 1.3 3 3-1.7 0-3-1.3-3-3ZM20 6c0-1.7 1.3-3 3-3 0 1.7-1.3 3-3 3Z"
          fill="currentColor"
        />
      </svg>
      <span
        className={`text-[1.65rem] font-bold leading-none tracking-tight text-navy-900 ${textClassName}`}
      >
        FreshCart
      </span>
    </Link>
  );
}
