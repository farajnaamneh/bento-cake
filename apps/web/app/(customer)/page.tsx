import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { cakeListResponseSchema, type Cake } from "@bento/shared";
import { CakeCard } from "@/components/bento/cake-card";
import { Icon } from "@/components/bento/icon";
import { HeroReel } from "@/components/bento/hero-reel";
import { HomeSections } from "@/components/bento/home-sections";
import { HOW_TO_CANCEL_ID } from "@/components/bento/legal";
import { SiteMenu } from "@/components/bento/site-menu";
import { apiFetch } from "@/lib/api";
import { businessDetail } from "@/lib/business";
import { HERO_TINT_ALPHA, WIDE_HERO_SCRIM, heroScrimCss } from "@/lib/contrast";
import { whatsappHref } from "@/lib/format";
import { homeSections } from "@/lib/home-sections";
import { pickFeaturedCakes } from "@/lib/menu-sections";
import { cn } from "@/lib/utils";
import { WIDE_LAYOUT, WIDE_QUERY, wideBand } from "@/lib/wide-layout";

/** Four menu cakes for the home row, one from each section first. The home page still renders if the API is down. */
async function loadFeaturedCakes(): Promise<Cake[]> {
  try {
    const { cakes, sections } = await apiFetch("/cakes", cakeListResponseSchema);
    return pickFeaturedCakes(cakes, sections, 4);
  } catch {
    return [];
  }
}

// Dark rose layer behind the hero text: full strength over the text area, fading out below it.
// lib/contrast.test.ts checks that white text keeps 4.5:1 over it even on a pure white pixel.
const heroScrim = `linear-gradient(to bottom, ${heroScrimCss()} 0, ${heroScrimCss()} 300px, ${heroScrimCss(0)} 400px)`;

const pillClass =
  "inline-flex items-center min-h-11 px-gutter-md rounded-full border border-white/85 bg-transparent font-label text-[13px] leading-[1.4] font-normal text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white wide:min-h-12 wide:px-[26px] wide:text-[16px] wide:hover:bg-white/10";

// Shared by the title and its dark layers: WIDE_HERO_SCRIM is measured in em of the title.
const wideTitleSize = "wide:text-[72px] wide-xl:text-[92px]";

// Hero stills: the real birthday cake photo on white, placed low so the title sits on plain background.
// Made from apps/web/public/images/products/birthday-22cm.webp (same photo as the reel's first frame).
const HERO_IMAGE = "/images/hero.webp";
const HERO_WIDE_IMAGE = "/images/hero_wide.webp";
const HERO_ALT = "עוגת יום הולדת עם לבבות ורודים וסרט ורוד";
const heroStillClass = "object-cover wide:object-right wide-lg:object-center";

/** First paint of the hero, under the video. With the desktop layout on, <picture> makes each width load one still. */
function HeroStill() {
  if (!WIDE_LAYOUT) {
    return <Image src={HERO_IMAGE} alt={HERO_ALT} fill priority sizes="448px" className={heroStillClass} />;
  }
  const phone = getImageProps({ src: HERO_IMAGE, alt: HERO_ALT, fill: true, sizes: "448px", loading: "eager" }).props;
  const wide = getImageProps({ src: HERO_WIDE_IMAGE, alt: "", width: 1920, height: 854, sizes: "100vw" }).props;
  return (
    <picture className="absolute inset-0">
      <source media={WIDE_QUERY} srcSet={wide.srcSet} sizes={wide.sizes} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- props (with alt) come from next/image */}
      <img {...phone} fetchPriority="high" className={heroStillClass} />
    </picture>
  );
}

export default async function WelcomePage() {
  const questionsHref = whatsappHref();
  const cakes = await loadFeaturedCakes();
  const pickupAddressShort = businessDetail("pickupAddressShort");
  return (
    <div className="bg-white text-ink">
      <section className="relative h-[70vh] min-h-[560px] overflow-hidden bg-blush-bg wide:h-auto wide:min-h-[66.667vw] wide:grid wide-lg:min-h-[min(44.444vw,720px)]">
        <HeroStill />
        <HeroReel />
        <div aria-hidden="true" className="absolute inset-0 bg-blush-bg/35 wide:hidden" />
        <div aria-hidden="true" className="absolute inset-0 wide:hidden" style={{ backgroundImage: heroScrim }} />
        {WIDE_LAYOUT ? (
          <div aria-hidden="true" className={cn("hidden wide:block absolute inset-0", wideTitleSize)}>
            <div className="absolute inset-0 bg-blush-bg" style={{ opacity: HERO_TINT_ALPHA.wide }} />
            <div className="absolute inset-0 wide-lg:hidden" style={{ backgroundImage: WIDE_HERO_SCRIM.tablet }} />
            <div
              className="absolute inset-0 hidden wide-lg:block"
              style={{ backgroundImage: WIDE_HERO_SCRIM.desktop }}
            />
          </div>
        ) : null}

        <header className="absolute top-0 inset-x-0 z-10 flex items-start justify-between px-gutter-md py-[14px] text-white wide:hidden">
          <Link
            href="/"
            aria-label="Bento.cake, דף הבית"
            className="flex flex-col items-center justify-center min-h-11 min-w-11 gap-px rounded-sm focus-visible:outline-2 focus-visible:outline-white"
          >
            <svg viewBox="0 0 30 30" className="size-[30px]" aria-hidden="true">
              <circle cx="15" cy="15" r="13" fill="#fff" />
              <path d="M9 17c2-5 10-5 12 0M11 13c1-3 7-3 8 0" stroke="#e9bdbb" strokeWidth="1.5" fill="none" />
            </svg>
            <span className="font-showcase text-[11px] leading-none" dir="ltr">
              Bento.cake
            </span>
          </Link>
          <div className="flex items-center gap-[14px]">
            {questionsHref ? (
              <a
                href={questionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center min-h-11 px-gutter-xs font-label text-[12px] font-normal focus-visible:outline-2 focus-visible:outline-white"
              >
                שאלה? כתבו לנו
              </a>
            ) : null}
            <SiteMenu questionsHref={questionsHref} />
          </div>
        </header>

        <div className="absolute top-[85px] inset-x-0 z-[5] px-gutter-lg text-center text-white wide:relative wide:top-0 wide:self-start wide:py-[44px] wide-lg:self-center">
          <h1 className={`font-showcase text-[48px] leading-none font-semibold tracking-[0.5px] ${wideTitleSize}`} dir="ltr">
            Bento.cake
          </h1>
          <p className="mt-[6px] font-body text-[20px] leading-[1.25] font-light text-balance wide:mt-[12px] wide:text-[22px] wide:leading-[1.35] wide-lg:mt-[16px] wide-lg:text-[24px]">
            עוגות לימי הולדת, לאהבה ולחגים, {WIDE_LAYOUT ? <br className="hidden wide:inline" /> : null}
            נאפות לפי הזמנה
          </p>
          <div className="mt-gutter-lg flex flex-wrap justify-center gap-[12px] wide:gap-[16px] wide-lg:mt-[32px]">
            <Link href="/date" className={pillClass}>
              בחרי תאריך והזמיני
            </Link>
            <Link href="/menu" className={pillClass}>
              לכל התפריט
            </Link>
          </div>
        </div>

        {/* Decoration only (one hero photo): hidden from assistive tech and not focusable. */}
        <div aria-hidden="true" className="wide:hidden">
          <div className="absolute end-[14px] top-[55%] flex flex-col gap-gutter-sm">
            <span className="size-1 rounded-full bg-white" />
            <span className="size-1 rounded-full bg-white" />
          </div>
          <div className="absolute bottom-[14px] inset-x-0 flex justify-center gap-[6px]">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <span key={i} className={`size-[5px] rounded-full ${i === 0 ? "bg-white" : "bg-white/60"}`} />
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="our-cakes"
        className={cn("pt-gutter-md pb-[20px] wide:py-[52px] wide-lg:py-[72px]", wideBand)}
      >
        <div className="wide:mb-[28px] wide:flex wide:flex-wrap wide:items-baseline wide:justify-between wide:gap-x-[24px]">
          <h2
            id="our-cakes"
            className="mb-[12px] text-center font-label text-[20px] font-normal text-ink wide:mb-0 wide:font-headline wide:text-[34px] wide:leading-[1.15] wide:font-bold"
          >
            העוגות שלנו
          </h2>
          {WIDE_LAYOUT ? (
            <Link
              href="/menu"
              className="hidden wide:inline-flex items-center min-h-11 font-label text-[16px] text-ink underline underline-offset-4 rounded-sm focus-visible:outline-2 focus-visible:outline-ink"
            >
              לכל התפריט
            </Link>
          ) : null}
        </div>
        {cakes.length > 0 ? (
          <div className="flex gap-[10px] px-[14px] pb-gutter-xs overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden wide:grid wide:grid-cols-4 wide:gap-[16px] wide:p-0 wide:overflow-visible wide-lg:gap-[24px]">
            {cakes.map((cake) => (
              <CakeCard key={cake.id} cake={cake} variant="showcase" />
            ))}
          </div>
        ) : null}
        <p className="mt-gutter-md text-center wide:hidden">
          <Link href="/menu" className="font-label text-[14px] text-ink underline underline-offset-[3px]">
            לכל התפריט
          </Link>
        </p>
      </section>

      <footer className="px-gutter-md pt-[14px] pb-gutter-lg border-t border-[#eee] flex flex-wrap items-center justify-between gap-gutter-sm font-label text-[13px] text-muted-aa wide:hidden">
        <span>{pickupAddressShort}</span>
        {/* Dedicated, prominent cancellation link on the home page (Consumer Protection Law s.14I). */}
        <Link
          href={`/cancellation#${HOW_TO_CANCEL_ID}`}
          className="inline-flex items-center gap-gutter-xs font-label text-[14px] font-medium text-ink underline underline-offset-[3px]"
        >
          <Icon name="event_busy" className="text-[18px]" />
          ביטול הזמנה
        </Link>
      </footer>

      <HomeSections sections={homeSections()} />
    </div>
  );
}
