import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Text input / textarea look from the prototype. */
export const inputClasses =
  "w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant blush:border-light-outline blush:min-h-11 px-gutter-md py-gutter-sm font-body text-body-lg text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary";

type FieldProps = {
  label: string;
  className?: string;
  /** The control, followed by any hint lines. */
  children: ReactNode;
};

/** Label wrapping its control, so clicking the label focuses it. */
export function Field({ label, className, children }: FieldProps) {
  return (
    <label className={cn("flex flex-col gap-gutter-xs w-full", className)}>
      <span className="font-label text-label-md text-light-on-surface">{label}</span>
      {children}
    </label>
  );
}

export function FieldHint({ className, children }: { className?: string; children: ReactNode }) {
  return <span className={cn("font-label text-label-sm text-light-on-surface-variant", className)}>{children}</span>;
}
