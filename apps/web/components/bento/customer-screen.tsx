import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { WIDE_LAYOUT } from "@/lib/wide-layout";
import { DesktopFooter } from "./desktop-footer";
import { DesktopHeader } from "./desktop-header";
import { LegalFooter } from "./legal";

/**
 * Shell of every customer screen: the phone column of <Screen>, with the legal footer.
 * With the desktop layout on, screens from 768px use the full width with one shared header and footer.
 * "blush" switches the shared tokens to the home page palette (app/globals.css).
 */
export function CustomerScreen({ children }: { children: ReactNode }) {
  return (
    <div className={cn("blush", WIDE_LAYOUT && "wide")}>
      <div className="min-h-dvh max-w-md mx-auto flex flex-col bg-light-surface wide:max-w-none">
        {WIDE_LAYOUT ? <DesktopHeader /> : null}
        {children}
        <LegalFooter />
        {WIDE_LAYOUT ? <DesktopFooter /> : null}
      </div>
    </div>
  );
}
