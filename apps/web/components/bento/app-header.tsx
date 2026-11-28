import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "./icon";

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

/** Round back button. The arrow points right because the layout is RTL. */
export function BackButton({ href, label = "חזרה" }: { href: string; label?: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low"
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
};

/** Flow screen header: back button + title, with an optional trailing item. */
export function ScreenHeader({ title, backHref, backLabel, trailing }: ScreenHeaderProps) {
  return (
    <AppHeader className="gap-gutter-md">
      <div className="flex items-center gap-gutter-md">
        <BackButton href={backHref} label={backLabel} />
        <h1 className="font-headline text-headline-md text-light-on-surface">{title}</h1>
      </div>
      {trailing}
    </AppHeader>
  );
}
