import type { ReactNode } from "react";
import { CustomerScreen } from "@/components/bento/customer-screen";
import { OrderDraftProvider } from "@/components/bento/order-draft";

// Customer screens live under "/". They never link to the admin area (D-41, see no-admin-links.test.ts).
export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <OrderDraftProvider>
      <CustomerScreen>{children}</CustomerScreen>
    </OrderDraftProvider>
  );
}
