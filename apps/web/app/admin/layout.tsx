import type { ReactNode } from "react";
import { Screen } from "@/components/bento/screen";

// Every admin page and its data is checked by the API server (D-41).
// proxy.ts only redirects to the login screen when the session cookie is missing.
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <Screen>{children}</Screen>;
}
