import type { ReactNode } from "react";
import { LegalFooter } from "@/components/bento/legal";
import { OrderDraftProvider } from "@/components/bento/order-draft";
import { Screen } from "@/components/bento/screen";

// Customer screens live under "/". They never link to the admin area (D-41, see no-admin-links.test.ts).
export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <OrderDraftProvider>
      <Screen>
        {children}
        <LegalFooter />
      </Screen>
    </OrderDraftProvider>
  );
}
