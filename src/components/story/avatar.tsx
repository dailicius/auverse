import { cn, initials, safeColor } from "@/lib/utils";

export function Avatar({
  name,
  color,
  emoji,
  size = "md",
  className,
}: {
  name: string;
  color?: string;
  emoji?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  const sizes = {
    xs: "size-7 text-[9px]",
    sm: "size-9 text-[11px]",
    md: "size-11 text-sm",
    lg: "size-14 text-base",
    xl: "size-20 text-2xl",
  };

  return (
    <span
      className={cn(
        "relative grid shrink-0 place-items-center rounded-full font-extrabold text-white shadow-inner",
        sizes[size],
        className,
      )}
      style={{
        background: `linear-gradient(140deg, ${safeColor(color)}, ${safeColor(
          color,
        )}b3)`,
      }}
      aria-hidden="true"
    >
      <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_22%,rgba(255,255,255,0.32),transparent_50%)]" />
      <span className="relative">{initials(name)}</span>
      {emoji && (
        <span className="absolute -bottom-1 -right-1 grid size-4 place-items-center rounded-full bg-night text-[8px] ring-1 ring-white/20">
          {emoji}
        </span>
      )}
    </span>
  );
}
