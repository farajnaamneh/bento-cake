import { cn } from "@/lib/utils";

type IconProps = {
  /** Material Symbols ligature name, e.g. "cake". */
  name: string;
  filled?: boolean;
  className?: string;
};

/** Decorative Material Symbol. Buttons that show only an icon need their own aria-label. */
export function Icon({ name, filled = false, className }: IconProps) {
  return (
    <span
      className={cn("material-symbols-outlined", className)}
      style={filled ? { fontVariationSettings: "'FILL' 1" } : undefined}
      aria-hidden="true"
    >
      {name}
    </span>
  );
}
