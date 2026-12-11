import { cn } from "@/lib/utils";

export function Logo({
  className,
  showText = true,
}: {
  className?: string;
  showText?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="relative grid size-9 place-items-center overflow-hidden rounded-[13px] bg-gradient-to-br from-violet via-fuchsia-500 to-pink shadow-[0_8px_24px_-6px_rgba(139,92,246,0.8)]">
        <span className="absolute inset-0 bg-[radial-gradient(circle_at_28%_20%,rgba(255,255,255,0.5),transparent_45%)]" />
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="relative size-5 text-white"
          aria-hidden="true"
        >
          <path
            d="M4.5 11.2c0-3.4 3.1-6.2 7-6.2s7 2.8 7 6.2-3.1 6.2-7 6.2c-.85 0-1.67-.13-2.42-.36L5.4 18.8l.72-2.85A5.8 5.8 0 0 1 4.5 11.2Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M8.4 11.4h7.2M8.4 8.9h4.6"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute -right-1 -top-1 text-[9px]">✦</span>
      </span>
      {showText && (
        <span className="font-display text-[19px] font-extrabold tracking-tight text-cream">
          AU<span className="text-violet">verse</span>
        </span>
      )}
    </span>
  );
}
