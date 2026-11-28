import Link from "next/link";
import { cn } from "@/lib/utils";
import { Icon } from "./icon";

type BrandMarkProps = {
  /** When set, the mark is a link (e.g. back to the home screen). */
  href?: string;
  iconClassName?: string;
  textClassName?: string;
  className?: string;
};

/** Filled cake icon + "Bento.cake" wordmark. */
export function BrandMark({ href, iconClassName, textClassName, className }: BrandMarkProps) {
  const content = (
    <>
      <Icon name="cake" filled className={cn("text-headline-md text-light-primary", iconClassName)} />
      <span className={cn("font-display text-headline-md text-light-on-surface", textClassName)}>Bento.cake</span>
    </>
  );
  const classes = cn("flex items-center gap-gutter-sm", className);
  return href ? (
    <Link href={href} className={classes}>
      {content}
    </Link>
  ) : (
    <div className={classes}>{content}</div>
  );
}

/** Small wordmark on the trailing side of a screen header. */
export function BrandWordmark() {
  return <span className="font-display text-title-md text-light-secondary">Bento.cake</span>;
}
