import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { wideFlowBand } from "@/lib/wide-layout";
import { Icon } from "./icon";
import { SiteHeader } from "./site-header";

/** Top bar with a bottom border. Children are laid out by the caller. */
export function AppHeader({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <header
      className={cn(
        "bg-light-surface border-b border-light-outline-variant px-page-margin py-gutter-md flex items-center justify-between gap-gutter-sm",
        className,
      )}
    >
      {children}
    </header>
  );
}

/** Round back button (44px, thin outline as the home pills). The arrow points right because the layout is RTL. */
export function BackButton({ href, label = "חזרה" }: { href: string; label?: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="inline-flex items-center justify-center size-11 shrink-0 rounded-full bg-transparent text-ink border border-ink/85 hover:bg-light-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
    >
      <Icon name="arrow_forward" className="text-title-lg" />
    </Link>
  );
}

type ScreenHeaderProps = {
  title: string;
  backHref: string;
  backLabel?: string;
  trailing?: ReactNode;
  /** Side padding of the row in the desktop layout, the same as the page content under it. */
  wideBand?: string;
};

/**
 * Customer flow screen header: the shared site bar (logo + menu, as on the home page),
 * then the back button + title row, with an optional trailing item (e.g. the cake price).
 */
export function ScreenHeader({ title, backHref, backLabel, trailing, wideBand = wideFlowBand }: ScreenHeaderProps) {
  return (
    <>
      <SiteHeader />
      <div
        className={cn(
          "bg-white px-page-margin pt-gutter-md pb-gutter-sm flex items-center justify-between gap-gutter-md wide:pt-[40px] wide:pb-[8px]",
          wideBand,
        )}
      >
        <div className="flex items-center gap-gutter-sm wide:gap-gutter-md">
          <BackButton href={backHref} label={backLabel} />
          <h1 className="font-headline text-[24px] leading-tight font-bold text-ink wide:text-[34px]">{title}</h1>
        </div>
        {trailing}
      </div>
    </>
  );
}
