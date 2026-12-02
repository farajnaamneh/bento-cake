import Image from "next/image";
import { cakeListResponseSchema, type Cake } from "@bento/shared";
import Link from "next/link";
import { AskWhatsApp } from "@/components/bento/ask-whatsapp";
import { BrandMark } from "@/components/bento/brand-mark";
import { ButtonLink } from "@/components/bento/button";
import { CakeCard } from "@/components/bento/cake-card";
import { Icon } from "@/components/bento/icon";
import { HOW_TO_CANCEL_ID } from "@/components/bento/legal";
import { apiFetch } from "@/lib/api";
import { businessDetail } from "@/lib/business";
import { BUSINESS, HERO_IMAGE } from "@/lib/mock-data";
import { whatsappHref } from "@/lib/format";

/** First menu cakes for the home grid. The home page still renders if the API is down. */
async function loadFeaturedCakes(): Promise<Cake[]> {
  try {
    const { cakes } = await apiFetch("/cakes", cakeListResponseSchema);
    return cakes.slice(0, 4);
  } catch {
    return [];
  }
}

export default async function WelcomePage() {
  const questionsHref = whatsappHref();
  const cakes = await loadFeaturedCakes();
  const pickupAddressShort = businessDetail("pickupAddressShort");
  return (
    <>
      <section className="relative w-full overflow-hidden flex flex-col justify-between gap-gutter-lg pb-gutter-lg">
        <Image
          src={HERO_IMAGE}
          alt="עוגת בנטו פירות יער ומסקרפונה"
          fill
          priority
          sizes="448px"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-light-inverse-surface/90 via-light-inverse-surface/65 to-light-surface" />
        <header className="relative z-10 px-page-margin pt-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <BrandMark
              className="gap-gutter-xs"
              iconClassName="text-light-inverse-on-surface"
              textClassName="text-display-lg-mobile text-light-inverse-on-surface"
            />
            <AskWhatsApp />
          </div>
          <nav
            aria-label="ניווט ראשי"
            className="flex items-center justify-center gap-gutter-md font-label text-label-sm text-light-inverse-on-surface"
          >
            <Link href="/" aria-current="page" className="border-b-2 border-light-inverse-on-surface pb-gutter-xs">
              ראשי
            </Link>
            <Link href="/menu" className="hover:underline">
              תפריט
            </Link>
            <Link href="/date" className="hover:underline">
              תאריכים
            </Link>
            {questionsHref ? (
              <a href={questionsHref} target="_blank" rel="noopener noreferrer" className="hover:underline">
                שאלות
              </a>
            ) : null}
          </nav>
        </header>
        <div className="relative z-10 px-page-margin pt-gutter-md flex flex-col items-center gap-gutter-sm text-center">
          <h1 className="font-display text-display-lg-mobile text-light-inverse-on-surface text-balance">
            עוגת בנטו אישית בקוטר {BUSINESS.cakeDiameter}, נאפית במיוחד למועד שלך
          </h1>
          <p className="font-body text-body-md text-light-on-surface bg-light-surface/95 rounded-full px-gutter-md py-gutter-xs">
            רואים מה פנוי בתאריך שלך ומזמינים בשתי דקות
          </p>
          <ButtonLink href="/date" className="gap-gutter-sm px-gutter-xl py-gutter-sm text-label-lg">
            בחרי תאריך והזמיני
          </ButtonLink>
        </div>
      </section>
      <main className="flex-1 px-page-margin py-gutter-md flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-light-on-surface">העוגות שלנו</h2>
          <Link href="/menu" className="font-label text-label-md text-light-secondary hover:underline">
            לכל התפריט
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-gutter-sm items-stretch">
          {cakes.map((cake) => (
            <CakeCard key={cake.id} cake={cake} variant="home" />
          ))}
        </div>
      </main>
      <footer className="mt-auto px-page-margin py-gutter-md border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm font-label text-label-sm text-light-on-surface-variant">
        <span>
          קוטר {BUSINESS.cakeDiameter}
          {pickupAddressShort ? ` · ${pickupAddressShort}` : null}
        </span>
        {/* Dedicated, prominent cancellation link on the home page (Consumer Protection Law s.14I). */}
        <Link
          href={`/cancellation#${HOW_TO_CANCEL_ID}`}
          className="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-secondary underline"
        >
          <Icon name="event_busy" className="text-title-md" />
          ביטול הזמנה
        </Link>
      </footer>
    </>
  );
}
