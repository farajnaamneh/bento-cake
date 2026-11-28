import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** White bordered card used across the prototype (`article` by default). */
export function Card({ className, ...props }: ComponentProps<"article">) {
  return (
    <article
      className={cn("w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg", className)}
      {...props}
    />
  );
}
