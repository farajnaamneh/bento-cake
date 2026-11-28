"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import type { Cake } from "@/lib/mock-data";
import { BUSINESS } from "@/lib/mock-data";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { useOrderDraft } from "./order-draft";

type CakeCardProps = {
  cake: Cake;
  /** "home": compact card on the welcome screen. "menu": menu card with diet badge and size. */
  variant: "home" | "menu";
};

export function CakeCard({ cake, variant }: CakeCardProps) {
  const router = useRouter();
  const { update } = useOrderDraft();
  const isMenu = variant === "menu";
  const Title = isMenu ? "h2" : "h3";

  function choose() {
    update({ cakeId: cake.id });
    router.push(`/cakes/${cake.id}`);
  }

  return (
    <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden flex flex-col">
      <Image
        src={cake.imageUrl}
        alt={cake.fullName}
        width={400}
        height={isMenu ? 144 : 128}
        sizes="(max-width: 448px) 50vw, 224px"
        className={cn("w-full object-cover bg-light-surface-container", isMenu ? "h-36" : "h-32")}
      />
      <div className="p-gutter-sm flex-1 flex flex-col items-center text-center gap-gutter-xs">
        <Title className="font-title text-title-md text-light-on-surface">{cake.name}</Title>
        {isMenu && cake.badge ? (
          <span className="inline-flex items-center rounded-full bg-light-secondary-container text-light-on-secondary-container px-gutter-sm py-gutter-xs font-label text-label-sm">
            {cake.badge}
          </span>
        ) : (
          <p className="font-label text-label-sm text-light-on-surface-variant">{cake.shortDesc}</p>
        )}
        <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
          {formatPrice(cake.priceAgorot)}
          {isMenu ? ` · ${BUSINESS.cakeDiameter}` : null}
        </span>
        <Button variant="tonal" size="sm" block={isMenu} onClick={choose} className="mt-auto">
          בחרי עוגה
        </Button>
      </div>
    </article>
  );
}
