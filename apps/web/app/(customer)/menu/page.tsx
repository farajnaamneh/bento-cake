import { cakeListResponseSchema } from "@bento/shared";
import { CakeCard } from "@/components/bento/cake-card";
import { choiceVariants } from "@/components/bento/choice";
import { SiteHeader } from "@/components/bento/site-header";
import { WideBox } from "@/components/bento/wide-box";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import { groupCakesBySection, type MenuGroup } from "@/lib/menu-sections";
import { WIDE_LAYOUT, wideBand } from "@/lib/wide-layout";
import { PickupDateBanner } from "./pickup-date-banner";

// Menu (PRD story 1, FR-1): active cakes from the API, in menu order, grouped by section (D-49).
// Diet filter chips from the prototype are v2 (PRD).
// Desktop (approved mockup): the cards in three columns, each section as wide as its cards. From 1024px the
// pickup date and the category list move to a column on the right.

/** Cards per row of the desktop grid. */
const WIDE_COLUMNS = 3;

/** Anchor id for a section heading; the "other cakes" group has no section id. */
function anchorId(group: MenuGroup): string {
  return group.id ? `section-${group.id}` : "section-other";
}

export default async function CakeCatalogPage() {
  const { cakes, sections } = await apiFetch("/cakes", cakeListResponseSchema);
  const groups = groupCakesBySection(cakes, sections);
  const hasHeadings = groups.some((g) => g.name !== null);

  return (
    <>
      <SiteHeader />
      <main
        className={cn(
          "flex-1 px-page-margin py-gutter-md flex flex-col gap-gutter-md wide:pt-[40px] wide:pb-[64px] wide:gap-gutter-lg wide-lg:grid wide-lg:grid-cols-[264px_minmax(0,1fr)] wide-lg:grid-rows-[auto_auto_auto_1fr] wide-lg:gap-x-[48px] wide-lg:content-start",
          wideBand,
        )}
      >
        {/* On phones the pickup date is the page heading; with the desktop layout this title is (below 768px for
            screen readers only), and the date becomes an h2. */}
        {WIDE_LAYOUT ? (
          <h1 className="sr-only wide:not-sr-only font-headline text-[40px] leading-tight font-bold text-ink wide-lg:col-start-1 wide-lg:row-start-1">
            התפריט
          </h1>
        ) : null}
        <PickupDateBanner />
        {groups.length === 0 ? (
          <p className="font-body text-body-md text-light-on-surface-variant text-center py-gutter-lg wide-lg:col-start-2 wide-lg:row-start-2">
            אין כרגע עוגות בתפריט. אפשר לכתוב לנו ב-WhatsApp.
          </p>
        ) : null}

        {hasHeadings && groups.length > 1 ? (
          // Wrapping row, so every category stays fully visible on a 375px screen.
          <nav aria-label="קטגוריות בתפריט" className="wide-lg:col-start-1 wide-lg:row-start-3">
            <ul className="flex flex-wrap justify-center gap-gutter-xs wide:justify-start wide-lg:flex-col wide-lg:flex-nowrap wide-lg:gap-0">
              {groups.map((group) => (
                <li key={anchorId(group)}>
                  <a
                    href={`#${anchorId(group)}`}
                    className={cn(
                      choiceVariants({ state: "idle", shape: "chip" }),
                      "whitespace-nowrap wide-lg:flex wide-lg:justify-between wide-lg:gap-gutter-sm wide-lg:min-h-12 wide-lg:px-gutter-sm wide-lg:whitespace-normal wide-lg:rounded-none wide-lg:bg-transparent wide-lg:border-0 wide-lg:border-b wide-lg:border-light-outline-variant",
                    )}
                  >
                    {group.name}
                    {WIDE_LAYOUT ? (
                      <span aria-hidden="true" className="hidden wide-lg:inline text-light-on-surface-variant tabular-nums">
                        {group.cakes.length}
                      </span>
                    ) : null}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        {groups.length > 0 ? (
        <WideBox className="flex flex-col gap-gutter-md wide:grid wide:grid-cols-3 wide:gap-x-gutter-lg wide:gap-y-[48px] wide:content-start wide-lg:col-start-2 wide-lg:row-start-2 wide-lg:row-span-3">
        {groups.map((group) => (
          <section
            key={anchorId(group)}
            id={hasHeadings ? anchorId(group) : undefined}
            aria-labelledby={hasHeadings ? `${anchorId(group)}-title` : undefined}
            className="flex flex-col gap-gutter-sm scroll-mt-gutter-md wide:grid wide:grid-cols-subgrid wide:grid-rows-subgrid wide:gap-x-gutter-lg wide:gap-y-gutter-md"
            // Desktop: as many columns as cards (at most three), and a row for the heading and each row of cards.
            style={
              WIDE_LAYOUT
                ? {
                    gridColumn: `span ${Math.min(group.cakes.length, WIDE_COLUMNS)}`,
                    gridRow: `span ${1 + Math.ceil(group.cakes.length / WIDE_COLUMNS)}`,
                  }
                : undefined
            }
          >
            {group.name ? (
              <h2
                id={`${anchorId(group)}-title`}
                className="font-headline text-[20px] leading-tight font-bold text-ink wide:col-span-full wide:self-end wide:text-[24px]"
              >
                {group.name}
              </h2>
            ) : null}
            <div className="grid grid-cols-2 gap-gutter-sm items-stretch wide:contents">
              {group.cakes.map((cake) => (
                <CakeCard key={cake.id} cake={cake} variant="menu" titleAs={group.name ? "h3" : "h2"} />
              ))}
            </div>
          </section>
        ))}
        </WideBox>
        ) : null}
      </main>
    </>
  );
}
