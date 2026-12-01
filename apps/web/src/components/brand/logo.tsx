import { cn } from "@/lib/cn";

/** FreshCart mark: a lime "leaf-cart" glyph + lowercase wordmark. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={cn("size-8", className)}>
      <rect width="40" height="40" rx="12" fill="#D4FF3A" />
      <path
        d="M11 14h3.2l2.6 11.2a2 2 0 0 0 2 1.6h9a2 2 0 0 0 1.9-1.4L32 18H16.4"
        fill="none"
        stroke="#11130F"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="19" cy="31" r="1.9" fill="#11130F" />
      <circle cx="27.5" cy="31" r="1.9" fill="#11130F" />
      <path d="M22.5 15.5c0-3.6 2.6-6.4 6.5-6.5.1 3.7-2.6 6.4-6.5 6.5Z" fill="#11130F" />
    </svg>
  );
}

export function Logo({ className, label = "FreshCart" }: { className?: string; label?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark />
      <span className="font-wide text-[19px] font-extrabold lowercase tracking-tight">{label}</span>
    </span>
  );
}
