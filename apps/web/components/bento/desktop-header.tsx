"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { whatsappHref } from "@/lib/format";
import { homeSections } from "@/lib/home-sections";
import { cn } from "@/lib/utils";
import { wideBand } from "@/lib/wide-layout";
import { SiteLogo } from "./site-header";

const PAGES = [
  { href: "/", label: "ראשי" },
  { href: "/menu", label: "תפריט" },
  { href: "/date", label: "תאריכים" },
] as const;

const linkClass =
  "inline-flex items-center min-h-11 px-[9px] wide-lg:px-[12px] font-label text-[15px] wide-lg:text-[16px] whitespace-nowrap text-ink hover:text-light-secondary rounded-sm focus-visible:outline-2 focus-visible:outline-light-secondary";

/** "/#about" -> moves the keyboard focus to the #about section, so Tab goes on from there and not from the link. */
function focusSection(href: string) {
  document.getElementById(href.slice(href.indexOf("#") + 1))?.focus({ preventScroll: true });
}

/** Top bar of the desktop layout: logo, the hamburger menu's links in a row, and the WhatsApp question link. */
export function DesktopHeader() {
  const pathname = usePathname();
  const questionsHref = whatsappHref();
  const sectionToFocus = useRef<string | null>(null);

  // A section link used on another page: wait until the home page is there.
  useEffect(() => {
    if (pathname === "/" && sectionToFocus.current) focusSection(sectionToFocus.current);
    sectionToFocus.current = null;
  }, [pathname]);

  return (
    <header
      className={cn(
        "hidden wide:flex flex-wrap items-center gap-x-[16px] wide-lg:gap-x-[40px] min-h-[84px] bg-white border-b border-light-outline-variant",
        wideBand,
      )}
    >
      <SiteLogo tone="dark" />
      <nav aria-label="ניווט ראשי" className="flex-1 flex flex-wrap wide-lg:gap-x-[8px]">
        {PAGES.map((page) => (
          <Link
            key={page.href}
            href={page.href}
            aria-current={pathname === page.href ? "page" : undefined}
            className={cn(
              linkClass,
              "rounded-none aria-[current=page]:font-semibold aria-[current=page]:text-light-secondary aria-[current=page]:shadow-[inset_0_-2px_var(--color-light-secondary)]",
            )}
          >
            {page.label}
          </Link>
        ))}
        {homeSections().navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => {
              if (pathname === "/") focusSection(link.href);
              else sectionToFocus.current = link.href;
            }}
            className={linkClass}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      {questionsHref ? (
        <a href={questionsHref} target="_blank" rel="noopener noreferrer" className={linkClass}>
          שאלה? כתבו לנו
        </a>
      ) : null}
    </header>
  );
}
