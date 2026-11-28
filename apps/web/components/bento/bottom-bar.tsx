import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Action area pinned under the content (the screen column is flex-col, so mt-auto pushes it down). */
export function BottomBar({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        "mt-auto bg-light-surface border-t border-light-outline-variant px-page-margin py-gutter-md flex flex-col gap-gutter-sm",
        className,
      )}
    >
      {children}
    </div>
  );
}
