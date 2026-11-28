import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SummaryRowProps = {
  label: string;
  children: ReactNode;
  /** Bottom divider between rows (confirmation screen). */
  divider?: boolean;
  labelClassName?: string;
  valueClassName?: string;
  className?: string;
};

/** "label ... value" row used by the order summary and the confirmation. */
export function SummaryRow({ label, children, divider, labelClassName, valueClassName, className }: SummaryRowProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-gutter-sm",
        divider && "pb-gutter-sm border-b border-light-outline-variant",
        className,
      )}
    >
      <span className={cn("font-body text-body-md text-light-on-surface-variant", labelClassName)}>{label}</span>
      <span className={cn("font-label text-label-md text-light-on-surface", valueClassName)}>{children}</span>
    </div>
  );
}
