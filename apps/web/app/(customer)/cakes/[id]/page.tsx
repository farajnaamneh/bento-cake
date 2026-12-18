import { notFound } from "next/navigation";
import { cakeResponseSchema, type Cake } from "@bento/shared";
import { ScreenHeader } from "@/components/bento/app-header";
import { AskWhatsApp } from "@/components/bento/ask-whatsapp";
import { BottomBar } from "@/components/bento/bottom-bar";
import { ButtonLink } from "@/components/bento/button";
import { CakeImage } from "@/components/bento/cake-image";
import { WideBox } from "@/components/bento/wide-box";
import { ApiError, apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { WIDE_LAYOUT, WIDE_QUERY, wideFlowBand } from "@/lib/wide-layout";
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
        trailing={<span className="font-label text-title-md font-medium text-light-secondary tabular-nums">{price}</span>}
      />
      {/* Desktop from 1024px: the photo on the right; the details, times and button on the left (plan, section b).
          main spans both columns and passes them on (subgrid), so the button can sit under the details. */}
      <WideBox
        className={cn(
          "flex-1 flex flex-col wide:pb-[64px] wide-lg:grid wide-lg:grid-cols-2 wide-lg:grid-rows-[auto_1fr] wide-lg:gap-x-[48px]",
          wideFlowBand,
        )}
      >
      <main className="flex-1 px-page-margin py-gutter-md flex flex-col gap-gutter-md wide:px-0 wide:pt-gutter-lg wide-lg:col-start-1 wide-lg:row-start-1 wide-lg:col-span-2 wide-lg:row-span-2 wide-lg:grid wide-lg:grid-cols-subgrid wide-lg:grid-rows-subgrid wide-lg:gap-x-[48px] wide-lg:gap-y-0 wide-lg:pb-0">
        <CakeImage
          cake={cake}
          width={800}
          height={352}
          sizes={WIDE_LAYOUT ? `(min-width: 64rem) 496px, ${WIDE_QUERY} 640px, 448px` : "448px"}
          priority
          className="w-full h-64 rounded-[2px] wide:h-80 wide-lg:row-span-2 wide-lg:h-auto wide-lg:aspect-square wide-lg:self-start wide-lg:sticky wide-lg:top-gutter-lg"
        />
        <WideBox className="flex flex-col gap-gutter-md wide-lg:col-start-2 wide-lg:row-start-1">
        <section className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-lg text-ink">{cake.name}</h2>
            {/* The size shows here (and in checkout and the order page), never on the menu or home cards. */}
            {cake.sizeLabel ? (
              <span className="font-label text-label-sm text-light-on-secondary-container bg-light-secondary-container rounded-full px-gutter-sm py-gutter-xs shrink-0">
                {cake.sizeLabel}
              </span>
            ) : null}
          </div>
          {cake.description ? (
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">{cake.description}</p>
          ) : null}
          {cake.extrasNote ? (
            <p className="font-body text-body-md text-light-on-surface text-pretty">{cake.extrasNote}</p>
          ) : null}
          <div className="bg-light-surface-container-low rounded-[2px] p-gutter-md flex items-center justify-between gap-gutter-sm">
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
        </WideBox>
      </main>
      <BottomBar className="wide:mt-0 wide:border-t-0 wide:bg-transparent wide:px-0 wide:pt-gutter-lg wide-lg:col-start-2 wide-lg:row-start-2 wide-lg:self-start">
        <ButtonLink href="/checkout" size="lg" block>
          לסיכום הזמנה · {price}
        </ButtonLink>
      </BottomBar>
      </WideBox>
    </>
  );
}
