import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Teach tailwind-merge the custom font-size tokens from globals.css. Without this,
// "text-label-md" is read as a color and drops "text-light-on-primary" (or the reverse).
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      font: ["display", "headline", "title", "body", "label", "mono"],
      text: [
        "display-lg",
        "display-lg-mobile",
        "headline-lg",
        "headline-md",
        "title-lg",
        "title-md",
        "body-lg",
        "body-md",
        "label-lg",
        "label-md",
        "label-sm",
        "mono-sm",
      ],
    },
  },
});

// shadcn/ui helper: merge Tailwind class names without conflicts.
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
