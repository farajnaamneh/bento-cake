import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** White bordered card used across the prototype (`article` by default).
 *  On customer screens: the home page card (2px corners, faint shadow, no border). */
export function Card({ className, ...props }: ComponentProps<"article">) {
  return (
    <article
      className={cn("w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg blush:border-transparent blush:shadow-card", className)}
      {...props}
    />
  );
}
