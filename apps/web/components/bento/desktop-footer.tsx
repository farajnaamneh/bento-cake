import Link from "next/link";
import { cn } from "@/lib/utils";
import { wideBand } from "@/lib/wide-layout";
import { Icon } from "./icon";
import { HOW_TO_CANCEL_ID, LEGAL_LINKS } from "./legal";

const focusClass = "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary";

/** Footer of the desktop layout: the legal links and the prominent cancellation link (Consumer Protection Law s.14I). */
export function DesktopFooter() {
  return (
    <footer
      className={cn(
        "hidden wide:flex flex-wrap items-center justify-between gap-x-[40px] gap-y-[24px] py-[40px] mt-auto bg-light-secondary-container text-light-on-secondary-container",
        wideBand,
      )}
    >
      <nav aria-label="מסמכים משפטיים" className="flex flex-wrap gap-x-[24px] gap-y-[4px]">
        {LEGAL_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn("inline-flex items-center min-h-11 font-label text-[15px] underline underline-offset-4", focusClass)}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <Link
        href={`/cancellation#${HOW_TO_CANCEL_ID}`}
        className={cn(
          "inline-flex items-center justify-center gap-[8px] min-h-12 px-[26px] bg-white border border-light-on-secondary-container font-label text-[16px] font-semibold",
          focusClass,
          "rounded-full",
        )}
      >
        <Icon name="event_busy" className="text-[20px]" />
        ביטול הזמנה
      </Link>
    </footer>
  );
}
