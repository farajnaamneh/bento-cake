import { cakeListResponseSchema } from "@bento/shared";
import { AppHeader } from "@/components/bento/app-header";
import { AskWhatsApp } from "@/components/bento/ask-whatsapp";
import { BrandMark } from "@/components/bento/brand-mark";
import { CakeCard } from "@/components/bento/cake-card";
import { apiFetch } from "@/lib/api";
import { PickupDateBanner } from "./pickup-date-banner";

// Menu (PRD story 1, FR-1): active cakes from the API, in menu order.
// Diet filter chips from the prototype are v2 (PRD).
export default async function CakeCatalogPage() {
  const { cakes } = await apiFetch("/cakes", cakeListResponseSchema);

  return (
    <>
      <AppHeader>
        <BrandMark href="/" iconClassName="text-light-secondary" />
        <AskWhatsApp />
      </AppHeader>
      <main className="flex-1 px-page-margin py-gutter-md flex flex-col gap-gutter-md">
        <PickupDateBanner />
        {cakes.length > 0 ? (
          <section className="grid grid-cols-2 gap-gutter-sm items-stretch">
            {cakes.map((cake) => (
              <CakeCard key={cake.id} cake={cake} variant="menu" />
            ))}
          </section>
        ) : (
          <p className="font-body text-body-md text-light-on-surface-variant text-center py-gutter-lg">
            אין כרגע עוגות בתפריט. אפשר לכתוב לנו ב-WhatsApp.
          </p>
        )}
      </main>
    </>
  );
}
