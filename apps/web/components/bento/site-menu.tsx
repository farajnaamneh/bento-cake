"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

type SiteMenuProps = {
  /** WhatsApp link for questions, or null while no number is set (then the item is hidden). */
  questionsHref: string | null;
};

const linkClass = "block py-[12px] border-b border-[#eee] font-label text-[17px] text-ink";

/**
 * Hamburger menu on the home hero (blush showcase template).
 * A disclosure: the button toggles a white panel with the main navigation.
 * Escape, the close button or a link closes it, and focus returns to the button.
 */
export function SiteMenu({ questionsHref }: SiteMenuProps) {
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

  return (
    <>
      <button
        ref={openButton}
        type="button"
        aria-label="פתיחת תפריט"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(true)}
        className="-m-[14px] size-11 grid place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-white"
      >
        <span aria-hidden="true" className="flex flex-col justify-between w-4 h-[11px]">
          <span className="block h-[1.5px] bg-white" />
          <span className="block h-[1.5px] bg-white" />
          <span className="block h-[1.5px] bg-white" />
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
          <Link href="/" aria-current="page" onClick={close} className={`${linkClass} font-medium`}>
            ראשי
          </Link>
          <Link href="/menu" onClick={close} className={linkClass}>
            תפריט
          </Link>
          <Link href="/date" onClick={close} className={linkClass}>
            תאריכים
          </Link>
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
