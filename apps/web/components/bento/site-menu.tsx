"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { homeSections } from "@/lib/home-sections";

type SiteMenuProps = {
  /** WhatsApp link for questions, or null while no number is set (then the item is hidden). */
  questionsHref: string | null;
  /** "light": white lines on the home hero photo. "dark": ink lines on the white header of the other screens. */
  tone?: "light" | "dark";
};

const linkClass =
  "block py-[12px] border-b border-[#eee] font-label text-[17px] text-ink aria-[current=page]:font-medium";

/**
 * Hamburger menu of the customer screens (blush showcase template).
 * A disclosure: the button toggles a white panel with the main navigation.
 * Escape, the close button or a link closes it, and focus returns to the button.
 */
export function SiteMenu({ questionsHref, tone = "light" }: SiteMenuProps) {
  const pathname = usePathname();
  const current = (href: string) => (pathname === href ? "page" : undefined);
  const line = tone === "light" ? "bg-white" : "bg-ink";
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const openButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open) {
      closeButton.current?.focus();
    } else if (wasOpen.current) {
      openButton.current?.focus();
    }
    wasOpen.current = open;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  /** For links to a home section: returning focus to the menu button would scroll back to the top. */
  function closeToSection() {
    wasOpen.current = false;
    setOpen(false);
  }

  return (
    <>
      <button
        ref={openButton}
        type="button"
        aria-label="פתיחת תפריט"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(true)}
        className={`-m-[14px] size-11 grid place-items-center rounded-full focus-visible:outline-2 ${tone === "light" ? "focus-visible:outline-white" : "focus-visible:outline-ink"}`}
      >
        <span aria-hidden="true" className="flex flex-col justify-between w-4 h-[11px]">
          <span className={`block h-[1.5px] ${line}`} />
          <span className={`block h-[1.5px] ${line}`} />
          <span className={`block h-[1.5px] ${line}`} />
        </span>
      </button>
      <div
        id={panelId}
        hidden={!open}
        className="absolute top-0 inset-x-0 z-20 bg-white/[.97] shadow-card px-gutter-lg pt-[56px] pb-gutter-lg"
      >
        <button
          ref={closeButton}
          type="button"
          aria-label="סגירת התפריט"
          onClick={close}
          className="absolute top-[12px] start-[12px] size-11 grid place-items-center text-[22px] text-ink rounded-full focus-visible:outline-2 focus-visible:outline-ink"
        >
          <span aria-hidden="true">×</span>
        </button>
        <nav aria-label="ניווט ראשי">
          <Link href="/" aria-current={current("/")} onClick={close} className={linkClass}>
            ראשי
          </Link>
          <Link href="/menu" aria-current={current("/menu")} onClick={close} className={linkClass}>
            תפריט
          </Link>
          <Link href="/date" aria-current={current("/date")} onClick={close} className={linkClass}>
            תאריכים
          </Link>
          {homeSections().navLinks.map((link) => (
            <Link key={link.href} href={link.href} onClick={closeToSection} className={linkClass}>
              {link.label}
            </Link>
          ))}
          {questionsHref ? (
            <a href={questionsHref} target="_blank" rel="noopener noreferrer" onClick={close} className={linkClass}>
              שאלות
            </a>
          ) : null}
        </nav>
      </div>
    </>
  );
}
