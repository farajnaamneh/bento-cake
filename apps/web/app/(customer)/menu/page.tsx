import { cakeListResponseSchema } from "@bento/shared";
import { AppHeader } from "@/components/bento/app-header";
import { AskWhatsApp } from "@/components/bento/ask-whatsapp";
import { BrandMark } from "@/components/bento/brand-mark";
import { CakeCard } from "@/components/bento/cake-card";
import { choiceVariants } from "@/components/bento/choice";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import { groupCakesBySection, type MenuGroup } from "@/lib/menu-sections";
import { PickupDateBanner } from "./pickup-date-banner";

// Menu (PRD story 1, FR-1): active cakes from the API, in menu order, grouped by section (D-49).
// Diet filter chips from the prototype are v2 (PRD).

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
      <AppHeader>
        <BrandMark href="/" iconClassName="text-light-secondary" />
        <AskWhatsApp />
      </AppHeader>
      <main className="flex-1 px-page-margin py-gutter-md flex flex-col gap-gutter-md">
        <PickupDateBanner />
        {groups.length === 0 ? (
          <p className="font-body text-body-md text-light-on-surface-variant text-center py-gutter-lg">
            אין כרגע עוגות בתפריט. אפשר לכתוב לנו ב-WhatsApp.
          </p>
        ) : null}

        {hasHeadings && groups.length > 1 ? (
          <nav aria-label="קטגוריות בתפריט" className="-mx-page-margin px-page-margin overflow-x-auto">
            <ul className="flex gap-gutter-xs w-max">
              {groups.map((group) => (
                <li key={anchorId(group)}>
                  <a
                    href={`#${anchorId(group)}`}
                    className={cn(choiceVariants({ state: "idle", shape: "chip" }), "inline-block whitespace-nowrap")}
                  >
                    {group.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        {groups.map((group) => (
          <section
            key={anchorId(group)}
            id={hasHeadings ? anchorId(group) : undefined}
            aria-labelledby={hasHeadings ? `${anchorId(group)}-title` : undefined}
            className="flex flex-col gap-gutter-sm scroll-mt-gutter-md"
          >
            {group.name ? (
              <h2 id={`${anchorId(group)}-title`} className="font-title text-title-lg text-light-on-surface">
                {group.name}
              </h2>
            ) : null}
            <div className="grid grid-cols-2 gap-gutter-sm items-stretch">
              {group.cakes.map((cake) => (
                <CakeCard key={cake.id} cake={cake} variant="menu" titleAs={group.name ? "h3" : "h2"} />
              ))}
            </div>
          </section>
        ))}
      </main>
    </>
  );
}
