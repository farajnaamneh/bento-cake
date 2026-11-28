"use client";

import { AppHeader } from "@/components/bento/app-header";
import { AskWhatsApp } from "@/components/bento/ask-whatsapp";
import { BrandMark } from "@/components/bento/brand-mark";
import { Button } from "@/components/bento/button";

// Shown when the menu cannot be loaded from the API.
export default function MenuError({ reset }: { error: Error; reset: () => void }) {
  return (
    <>
      <AppHeader>
        <BrandMark href="/" iconClassName="text-light-secondary" />
        <AskWhatsApp />
      </AppHeader>
      <main className="flex-1 px-page-margin py-gutter-xl flex flex-col items-center gap-gutter-md text-center">
        <h1 className="font-headline text-headline-md text-light-on-surface">לא הצלחנו לטעון את התפריט</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">נסי שוב בעוד רגע.</p>
        <Button variant="tonal" onClick={reset}>
          לנסות שוב
        </Button>
      </main>
    </>
  );
}
