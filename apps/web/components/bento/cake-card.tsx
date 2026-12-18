"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Cake } from "@bento/shared";
import { formatPrice } from "@/lib/format";
import { WIDE_LAYOUT, WIDE_QUERY } from "@/lib/wide-layout";
import { Button } from "./button";
import { CakeImage } from "./cake-image";
import { useOrderDraft } from "./order-draft";

type CakeCardProps = {
  cake: Cake;
  /** "showcase": small white card in the home page row (blush showcase template). "menu": menu card with size. */
  variant: "showcase" | "menu";
  /** Heading level of the cake name. Default: h2 on the menu, h3 on home. Use h3 under a menu section heading. */
  titleAs?: "h2" | "h3";
};

export function CakeCard({ cake, variant, titleAs }: CakeCardProps) {
  const router = useRouter();
  const { update } = useOrderDraft();
  const isMenu = variant === "menu";
  const Title = titleAs ?? (isMenu ? "h2" : "h3");

  if (variant === "showcase") {
    // The whole card is the link. It picks the cake in the draft, like the menu's "בחרי עוגה" button.
    return (
      <Link
        href={`/cakes/${cake.id}`}
        onClick={() => update({ cakeId: cake.id })}
        className="block shrink-0 basis-[calc((100%-30px)/4)] min-w-28 bg-white rounded-[2px] shadow-card overflow-hidden text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink wide:flex wide:flex-col wide:min-w-0"
      >
        <CakeImage
          cake={cake}
          width={224}
          height={249}
          sizes={WIDE_LAYOUT ? `${WIDE_QUERY} 282px, 112px` : "112px"}
          className="block w-full aspect-[0.9] h-auto"
        />
        <div className="px-gutter-sm pt-[10px] pb-[12px] wide:flex-1 wide:flex wide:flex-col wide:px-[12px] wide:pt-[12px] wide:pb-[16px] wide-lg:px-[16px] wide-lg:pt-[16px] wide-lg:pb-[20px]">
          <Title className="font-label text-[14px] leading-[1.2] font-medium text-ink wide:text-[16px] wide-lg:text-[18px]">{cake.name}</Title>
          {cake.description ? (
            <p className="mt-gutter-sm font-label text-[12px] leading-[1.35] font-normal text-muted-aa line-clamp-2 wide:line-clamp-none wide:text-[14px] wide:leading-[1.45]">
              {cake.description}
            </p>
          ) : null}
          <p className="mt-gutter-xs font-label text-[13px] font-medium text-light-secondary tabular-nums wide:mt-auto wide:pt-[12px] wide:text-[17px]">
            {formatPrice(cake.priceAgorot)}
          </p>
        </div>
      </Link>
    );
  }

  function choose() {
    update({ cakeId: cake.id });
    router.push(`/cakes/${cake.id}`);
  }

  return (
    <article className="bg-white rounded-[2px] shadow-card overflow-hidden flex flex-col">
      <CakeImage
        cake={cake}
        width={400}
        height={144}
        sizes={WIDE_LAYOUT ? `${WIDE_QUERY} 336px, (max-width: 448px) 50vw, 224px` : "(max-width: 448px) 50vw, 224px"}
        className="w-full h-36 wide:h-auto wide:aspect-[0.9]"
      />
      <div className="p-gutter-sm flex-1 flex flex-col items-center text-center gap-gutter-xs wide:p-gutter-md wide:items-stretch wide:text-start wide:gap-gutter-sm">
        <Title className="font-label text-[16px] leading-tight font-medium text-ink wide:text-[18px]">{cake.name}</Title>
        {cake.description ? (
          <p className="font-label text-label-sm text-light-on-surface-variant line-clamp-2 wide:line-clamp-none wide:text-[14px] wide:leading-[1.45]">{cake.description}</p>
        ) : null}
        <span className="font-label text-label-md font-medium text-light-secondary tabular-nums">
          {formatPrice(cake.priceAgorot)}
          {isMenu ? ` · ${cake.sizeLabel}` : null}
        </span>
        <Button variant="primary" size="sm" block={isMenu} onClick={choose} className="mt-auto">
          בחרי עוגה
        </Button>
      </div>
    </article>
  );
}
