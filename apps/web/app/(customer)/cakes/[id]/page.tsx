import { notFound } from "next/navigation";
import { cakeResponseSchema, type Cake } from "@bento/shared";
import { ScreenHeader } from "@/components/bento/app-header";
import { AskWhatsApp } from "@/components/bento/ask-whatsapp";
import { BottomBar } from "@/components/bento/bottom-bar";
import { ButtonLink } from "@/components/bento/button";
import { CakeImage } from "@/components/bento/cake-image";
import { ApiError, apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { CakeOptions } from "./cake-options";

/** The active cake, or null when the API answers 404 (unknown, inactive or malformed id). */
async function loadCake(id: string): Promise<Cake | null> {
  try {
    const { cake } = await apiFetch(`/cakes/${encodeURIComponent(id)}`, cakeResponseSchema);
    return cake;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export default async function CakeCustomizationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cake = await loadCake(id);
  if (!cake) notFound();
  const price = formatPrice(cake.priceAgorot);

  return (
    <>
      <ScreenHeader
        title="התאמת עוגה ושעת איסוף"
        backHref="/menu"
        backLabel="חזרה לתפריט"
        trailing={<span className="font-mono text-title-md text-light-secondary tabular-nums">{price}</span>}
      />
      <main className="flex-1 px-page-margin py-gutter-md flex flex-col gap-gutter-md">
        <CakeImage
          cake={cake}
          width={800}
          height={352}
          sizes="448px"
          priority
          className="w-full h-44 rounded-lg border border-light-secondary"
        />
        <section className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-lg text-light-on-surface">{cake.name}</h2>
            <span className="font-label text-label-sm text-light-on-secondary-container bg-light-secondary-container rounded-full px-gutter-sm py-gutter-xs shrink-0">
              {cake.sizeLabel}
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">{cake.description}</p>
          <div className="bg-light-surface-container-low rounded-lg p-gutter-md flex items-center justify-between gap-gutter-sm border border-light-outline-variant">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">אלרגנים</span>
              <span className="font-body text-body-md text-light-on-surface-variant">
                {cake.allergens ?? "יש לשאול אותנו"}
              </span>
            </div>
            <AskWhatsApp />
          </div>
        </section>
        <CakeOptions cakeId={cake.id} />
      </main>
      <BottomBar>
        <ButtonLink href="/checkout" size="lg" block>
          לסיכום הזמנה · {price}
        </ButtonLink>
      </BottomBar>
    </>
  );
}
