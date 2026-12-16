import Image from "next/image";
import type { ReactNode } from "react";
import { CAKE_MESSAGE_MAX } from "@bento/shared";
import { ABOUT_ID, CONTACT_ID, type HomeSectionsData } from "@/lib/home-sections";
import { cn } from "@/lib/utils";
import { AskWhatsApp } from "./ask-whatsapp";

const STEPS = [
  { title: "בוחרים תאריך", text: "בוחרים ביומן יום פנוי לאיסוף." },
  { title: "בוחרים עוגה ושעה", text: `בוחרים עוגה ושעת איסוף, ואפשר להוסיף ברכה של עד ${CAKE_MESSAGE_MAX} תווים.` },
  { title: "באים לאסוף", text: "מגיעים לאיסוף עצמי בתאריך ובשעה שבחרתם." },
] as const;

type SectionProps = { id: string; title: string; tinted?: boolean; children: ReactNode };

function Section({ id, title, tinted, children }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn("px-page-margin py-gutter-xl", tinted && "bg-light-surface-container-low")}
    >
      <h2 id={`${id}-title`} className="mb-gutter-md font-headline text-headline-lg text-ink">
        {title}
      </h2>
      {children}
    </section>
  );
}

const contactLinkClass =
  "inline-flex items-center min-h-11 self-start font-label text-[16px] text-ink underline underline-offset-[3px] break-all rounded-sm focus-visible:outline-2 focus-visible:outline-ink";

/** "How to order", then "about" and "contact" when lib/home-sections.ts says they have real content. */
export function HomeSections({ sections: { about, contact } }: { sections: HomeSectionsData }) {
  return (
    <>
      <Section id="how-to-order" title="איך מזמינים" tinted>
        <ol role="list" className="flex flex-col gap-gutter-lg">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex items-start gap-gutter-md">
              <span
                aria-hidden="true"
                className="min-w-[32px] shrink-0 text-center font-showcase text-[52px] leading-[0.9] font-semibold text-light-secondary"
              >
                {i + 1}
              </span>
              <div className="min-w-0">
                <h3 className="font-label text-[18px] leading-[1.3] font-semibold text-ink">{step.title}</h3>
                <p className="mt-gutter-xs font-body text-body-lg text-light-on-surface-variant">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      {about ? (
        <Section id={ABOUT_ID} title="על המאפייה">
          {about.photo ? (
            <Image
              src={about.photo.src}
              alt={about.photo.alt}
              width={832}
              height={624}
              sizes="448px"
              className="mb-gutter-md w-full aspect-[4/3] h-auto object-cover rounded-[2px]"
            />
          ) : null}
          <p className="font-body text-body-lg text-light-on-surface-variant whitespace-pre-line">{about.text}</p>
        </Section>
      ) : null}

      {contact ? (
        <Section id={CONTACT_ID} title="איסוף ויצירת קשר" tinted>
          <div className="flex flex-col gap-gutter-sm">
            {contact.address ? (
              <p className="font-body text-body-lg text-light-on-surface-variant">{contact.address}</p>
            ) : null}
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
            {contact.whatsapp ? <AskWhatsApp size="md" block /> : null}
          </div>
        </Section>
      ) : null}
    </>
  );
}
