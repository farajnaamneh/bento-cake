import type { ReactNode } from "react";

/** Phone-width column every screen renders in (max-w-md, centered). */
export function Screen({ children }: { children: ReactNode }) {
  return <div className="min-h-dvh max-w-md mx-auto flex flex-col bg-light-surface">{children}</div>;
}
