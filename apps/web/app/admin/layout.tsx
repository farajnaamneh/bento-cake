import type { ReactNode } from "react";
import { Screen } from "@/components/bento/screen";

// TODO(stage 6): every admin page and its data is checked by the API server (D-41).
// Until then these screens show mock data only.
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <Screen>{children}</Screen>;
}
