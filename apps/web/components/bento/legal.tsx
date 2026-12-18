import Link from "next/link";
import type { ReactNode } from "react";
import { businessDetail, type BusinessField } from "@/lib/business";
import { cn } from "@/lib/utils";
import { wideTextBand } from "@/lib/wide-layout";
import { ScreenHeader } from "./app-header";
import { Icon } from "./icon";

// Legal pages (FR-13, story 8). The wording is a draft until a lawyer approves it (README open questions).

export const LEGAL_LINKS = [
  { href: "/terms", label: "תנאי שימוש" },
  { href: "/privacy", label: "מדיניות פרטיות" },
  { href: "/cancellation", label: "מדיניות ביטולים" },
  { href: "/accessibility", label: "הצהרת נגישות" },
] as const;

/** Anchor of the "how to cancel" section, linked from the home page (Consumer Protection Law s.14I). */
export const HOW_TO_CANCEL_ID = "how-to-cancel";

/** Thin footer with the legal links, rendered under every customer screen. */
export function LegalFooter() {
  return (
    <footer className="px-page-margin py-gutter-sm border-t border-light-outline-variant bg-light-surface wide:hidden">
      <nav
        aria-label="מסמכים משפטיים"
        className="flex flex-wrap items-center justify-center gap-x-gutter-md gap-y-gutter-xs font-label text-label-sm text-light-on-surface-variant"
      >
        {LEGAL_LINKS.map((link) => (
          <Link key={link.href} href={link.href} className="hover:underline">
            {link.label}
          </Link>
        ))}
      </nav>
    </footer>
  );
}

/** Visible gap in a draft text: something only the lawyer or the owner can fill in. */
export function Pending({ children }: { children: ReactNode }) {
  return (
    <mark className="bg-light-tertiary-container text-light-on-tertiary-container rounded-sm px-gutter-xs box-decoration-clone">
      [ממתין לבדיקת עורך דין: {children}]
    </mark>
  );
}

/** Same as Pending, for business details the owner has not decided yet. */
export function MissingDetail({ children }: { children: ReactNode }) {
  return (
    <mark className="bg-light-tertiary-container text-light-on-tertiary-container rounded-sm px-gutter-xs box-decoration-clone">
      [חסר: {children}]
    </mark>
  );
}

/** One business detail from lib/business.ts, or a "missing" marker until the owner provides it. */
export function BusinessDetail({ field, missing }: { field: BusinessField; missing: string }) {
  return businessDetail(field) ?? <MissingDetail>{missing}</MissingDetail>;
}

export function LegalSection({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return (
    <section id={id} className="flex flex-col gap-gutter-sm scroll-mt-gutter-lg">
      <h2 className="font-title text-title-md text-light-on-surface">{title}</h2>
      <div className="flex flex-col gap-gutter-sm font-body text-body-md text-light-on-surface-variant text-pretty [&_ul]:list-disc [&_ul]:ps-gutter-lg [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-gutter-xs">
        {children}
      </div>
    </section>
  );
}

type LegalPageProps = {
  title: string;
  updated: string;
  className?: string;
  children: ReactNode;
};

/** Shell for a legal page: header, draft banner, sections, and links to the other two pages. */
export function LegalPage({ title, updated, className, children }: LegalPageProps) {
  return (
    <>
      <ScreenHeader title={title} backHref="/" backLabel="חזרה לדף הבית" wideBand={wideTextBand} />
      <main
        className={cn("flex-1 px-page-margin py-gutter-lg flex flex-col gap-gutter-lg wide:pb-[64px]", wideTextBand, className)}
      >
        {/* TODO(stage 8): remove the banner once the lawyer approves the wording. */}
        <div
          role="note"
          className="w-full bg-light-tertiary-container border border-light-tertiary rounded-lg p-gutter-md flex items-start gap-gutter-sm"
        >
          <Icon name="gavel" className="text-title-md text-light-on-tertiary-container shrink-0" />
          <p className="font-label text-label-md text-light-on-tertiary-container">
            טיוטה — הנוסח ממתין לבדיקת עורך דין
          </p>
        </div>
        <p className="font-label text-label-sm text-light-on-surface-variant">עדכון אחרון: {updated}</p>
        {children}
      </main>
    </>
  );
}
