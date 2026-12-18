import type { ReactNode } from "react";
import { WIDE_LAYOUT } from "@/lib/wide-layout";

/**
 * A box that groups elements for the desktop layout (lib/wide-layout.ts), e.g. one column of a page.
 * While the desktop layout is off it is not rendered at all: its children are placed as they are.
 * Below 768px it must look like no box is there, so give it the same flex and gap as its parent.
 */
export function WideBox({ className, children }: { className: string; children: ReactNode }) {
  return WIDE_LAYOUT ? <div className={className}>{children}</div> : <>{children}</>;
}
