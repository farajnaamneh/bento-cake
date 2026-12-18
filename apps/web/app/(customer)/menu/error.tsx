"use client";

import { Button } from "@/components/bento/button";
import { SiteHeader } from "@/components/bento/site-header";

// Shown when the menu cannot be loaded from the API.
export default function MenuError({ reset }: { error: Error; reset: () => void }) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 px-page-margin py-gutter-xl flex flex-col items-center gap-gutter-md text-center wide:py-[96px]">
        <h1 className="font-headline text-headline-md text-light-on-surface">לא הצלחנו לטעון את התפריט</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">נסי שוב בעוד רגע.</p>
        <Button variant="tonal" onClick={reset}>
          לנסות שוב
        </Button>
      </main>
    </>
  );
}
