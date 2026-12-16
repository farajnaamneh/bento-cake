import Image from "next/image";
import type { ReactNode } from "react";
import { CAKE_MESSAGE_MAX } from "@bento/shared";
import { ABOUT_ID, CONTACT_ID, type HomeSectionsData } from "@/lib/home-sections";
import { cn } from "@/lib/utils";
import { WIDE_LAYOUT, WIDE_QUERY, wideBand } from "@/lib/wide-layout";
import { AskWhatsApp } from "./ask-whatsapp";

const STEPS = [
  { title: "בוחרים תאריך", text: "בוחרים ביומן יום פנוי לאיסוף." },
  { title: "בוחרים עוגה ושעה", text: `בוחרים עוגה ושעת איסוף, ואפשר להוסיף ברכה של עד ${CAKE_MESSAGE_MAX} תווים.` },
  { title: "באים לאסוף", text: "מגיעים לאיסוף עצמי בתאריך ובשעה שבחרתם." },
] as const;

type SectionProps = { id: string; title: string; tinted?: boolean; className?: string; children: ReactNode };

function Section({ id, title, tinted, className, children }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      tabIndex={WIDE_LAYOUT ? -1 : undefined} // <DesktopHeader> moves the focus here.
      className={cn(
        "px-page-margin py-gutter-xl outline-none wide:py-[52px] wide-lg:py-[72px]",
        wideBand,
        tinted && "bg-light-surface-container-low",
        className,
      )}
    >
      <h2
        id={`${id}-title`}
        className="mb-gutter-md font-headline text-headline-lg text-ink wide:mb-[28px] wide:text-[34px] wide:leading-[1.15]"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Subheading that only the desktop columns need. */
function ColumnTitle({ children }: { children: ReactNode }) {
  return WIDE_LAYOUT ? (
    <h3 className="hidden wide:block mb-[4px] font-label text-[16px] font-semibold text-ink">{children}</h3>
  ) : null;
}

const contactLinkClass =
  "inline-flex items-center min-h-11 self-start font-label text-[16px] text-ink underline underline-offset-[3px] break-all rounded-sm focus-visible:outline-2 focus-visible:outline-ink";

function contactTitle({ phone, email }: NonNullable<HomeSectionsData["contact"]>): string {
  if (phone && email) return 'טלפון ודוא"ל';
  return phone ? "טלפון" : 'דוא"ל';
}

/** "How to order", then "about" and "contact" when lib/home-sections.ts says they have real content. */
export function HomeSections({ sections: { about, contact } }: { sections: HomeSectionsData }) {
  return (
    <>
      <Section id="how-to-order" title="איך מזמינים" tinted>
        <ol role="list" className="flex flex-col gap-gutter-lg wide:grid wide:grid-cols-3 wide:gap-[20px] wide-lg:gap-[24px]">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex items-start gap-gutter-md wide:flex-col wide:gap-[8px] wide-lg:flex-row wide-lg:gap-[20px]">
              <span
                aria-hidden="true"
                className="min-w-[32px] shrink-0 text-center font-showcase text-[52px] leading-[0.9] font-semibold text-light-secondary wide:min-w-0 wide-lg:text-[64px]"
              >
                {i + 1}
              </span>
              <div className="min-w-0">
                <h3 className="font-label text-[18px] leading-[1.3] font-semibold text-ink wide:text-[20px]">{step.title}</h3>
                <p className="mt-gutter-xs font-body text-body-lg text-light-on-surface-variant">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      {about ? (
        <Section
          id={ABOUT_ID}
          title="על המאפייה"
          className={
            about.photo
              ? "wide:grid wide:grid-cols-2 wide:grid-rows-[1fr_auto_auto_1fr] wide:gap-x-[32px] wide-lg:gap-x-[64px] wide:[&>h2]:row-start-2"
              : undefined
          }
        >
          {about.photo ? (
            <Image
              src={about.photo.src}
              alt={about.photo.alt}
              width={832}
              height={624}
              sizes={WIDE_LAYOUT ? `${WIDE_QUERY} 568px, 448px` : "448px"}
              className="mb-gutter-md w-full aspect-[4/3] h-auto object-cover rounded-[2px] wide:col-start-2 wide:row-start-1 wide:row-span-4 wide:self-center wide:mb-0 wide:aspect-[16/10]"
            />
          ) : null}
          <p className="font-body text-body-lg text-light-on-surface-variant whitespace-pre-line wide:max-w-[720px] wide:col-start-1 wide:row-start-3">{about.text}</p>
        </Section>
      ) : null}

      {contact ? (
        <Section id={CONTACT_ID} title="איסוף ויצירת קשר" tinted>
          {/* `contents` keeps the single phone column; on desktop each group is a column of its own. */}
          <div className="flex flex-col gap-gutter-sm wide:grid wide:grid-cols-3 wide:gap-[20px] wide-lg:gap-[32px]">
            {contact.address ? (
              <div className="contents wide:block">
                <ColumnTitle>איסוף עצמי</ColumnTitle>
                <p className="font-body text-body-lg text-light-on-surface-variant">{contact.address}</p>
                {WIDE_LAYOUT ? (
                  <p className="hidden wide:block mt-[6px] font-body text-body-lg text-light-on-surface-variant">
                    התאריכים והשעות הפנויים מוצגים ביומן.
                  </p>
                ) : null}
              </div>
            ) : null}
            {contact.phone || contact.email ? (
              <div className="contents wide:flex wide:flex-col">
                <ColumnTitle>{contactTitle(contact)}</ColumnTitle>
                {contact.phone ? (
                  <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} dir="ltr" className={contactLinkClass}>
                    {contact.phone}
                  </a>
                ) : null}
                {contact.email ? (
                  <a href={`mailto:${contact.email}`} dir="ltr" className={contactLinkClass}>
                    {contact.email}
                  </a>
                ) : null}
              </div>
            ) : null}
            {contact.whatsapp ? (
              <div className="contents wide:block">
                <ColumnTitle>שאלה לפני שמזמינים?</ColumnTitle>
                {WIDE_LAYOUT ? (
                  <p className="hidden wide:block mb-[14px] font-body text-body-lg text-light-on-surface-variant">
                    כותבים לנו ב-WhatsApp.
                  </p>
                ) : null}
                <AskWhatsApp
                  size="md"
                  block
                  className="wide:w-auto wide:max-w-full wide:min-h-12 wide:px-[26px] wide:bg-transparent wide:border-ink/85 wide:text-[16px] wide:[&>span:first-child]:shrink-0"
                />
              </div>
            ) : null}
          </div>
        </Section>
      ) : null}
    </>
  );
}
