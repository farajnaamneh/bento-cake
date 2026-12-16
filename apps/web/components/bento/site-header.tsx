import Link from "next/link";
import { whatsappHref } from "@/lib/format";
import { SiteMenu } from "./site-menu";

/** The home page logo: white circle mark with the "Bento.cake" word under it. */
export function SiteLogo({ tone }: { tone: "light" | "dark" }) {
  const ink = tone === "light" ? "#fff" : "#1a1a1a";
  return (
    <Link
      href="/"
      aria-label="Bento.cake, דף הבית"
      className={`flex flex-col items-center justify-center min-h-11 min-w-11 gap-px rounded-sm focus-visible:outline-2 ${
        tone === "light" ? "focus-visible:outline-white" : "focus-visible:outline-ink"
      }`}
      style={{ color: ink }}
    >
      <svg viewBox="0 0 30 30" className="size-[30px] wide:size-[36px]" aria-hidden="true">
        <circle cx="15" cy="15" r="13" fill={tone === "light" ? "#fff" : "#f0cfcd"} />
        <path
          d="M9 17c2-5 10-5 12 0M11 13c1-3 7-3 8 0"
          stroke={tone === "light" ? "#e9bdbb" : "#8c3a4b"}
          strokeWidth="1.5"
          fill="none"
        />
      </svg>
      <span className="font-showcase text-[11px] wide:text-[15px] leading-none" dir="ltr">
        Bento.cake
      </span>
    </Link>
  );
}

/**
 * Top bar of every customer screen except the home hero, which has its own photo version:
 * logo on the right, the WhatsApp questions link (only when a number is set) and the menu on the left.
 */
export function SiteHeader() {
  const questionsHref = whatsappHref();
  return (
    <header className="relative bg-white text-ink px-gutter-md py-gutter-sm flex items-center justify-between border-b border-[#eee4e4] wide:hidden">
      <SiteLogo tone="dark" />
      <div className="flex items-center gap-[14px]">
        {questionsHref ? (
          <a
            href={questionsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center min-h-11 px-gutter-xs font-label text-[12px] font-normal rounded-sm focus-visible:outline-2 focus-visible:outline-ink"
          >
            שאלה? כתבו לנו
          </a>
        ) : null}
        <SiteMenu questionsHref={questionsHref} tone="dark" />
      </div>
    </header>
  );
}
