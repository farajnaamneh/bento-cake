import Link from "next/link";
import { AppHeader } from "@/components/bento/app-header";
import { Icon } from "@/components/bento/icon";
import { cn } from "@/lib/utils";
import { LogoutButton } from "./logout-button";

/** Admin top bar: cake icon + screen title, a link back to the customer site, and logout. */
export function AdminHeader({ title }: { title: string }) {
  return (
    <AppHeader>
      <div className="flex items-center gap-gutter-sm">
        <Icon name="cake" filled className="text-headline-md text-light-primary" />
        <h1 className="font-headline text-headline-md text-light-on-surface">{title}</h1>
      </div>
      <div className="flex items-center gap-gutter-md">
        <Link href="/" className="font-label text-label-sm text-light-primary hover:underline">
          תצוגת לקוחה
        </Link>
        <LogoutButton />
      </div>
    </AppHeader>
  );
}

// 1.0 has only the orders screen. Days & hours, questions and metrics are 1.1.
const NAV_ITEMS = [{ href: "/admin/orders", icon: "receipt_long", label: "הזמנות" }] as const;

export function AdminNav({ active }: { active: (typeof NAV_ITEMS)[number]["href"] }) {
  return (
    <nav aria-label="ניווט ניהול" className="mt-auto bg-light-surface border-t border-light-outline-variant flex">
      {NAV_ITEMS.map((item) => {
        const isActive = item.href === active;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex-1 flex flex-col items-center justify-center py-gutter-sm gap-gutter-xs",
              isActive
                ? "text-light-primary border-t-2 border-light-primary"
                : "text-light-on-surface-variant hover:text-light-primary",
            )}
          >
            <Icon name={item.icon} filled={isActive} className="text-title-lg" />
            <span className="font-label text-label-sm">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
