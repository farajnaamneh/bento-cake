import { whatsappHref } from "@/lib/format";
import { cn } from "@/lib/utils";
import { buttonVariants } from "./button";
import { Icon } from "./icon";

type AskWhatsAppProps = {
  label?: string;
  size?: "xs" | "md";
  block?: boolean;
  className?: string;
};

/**
 * "שאלה? כתבו לנו" opens a WhatsApp chat with the business (FR-12).
 * Replaces the prototype's question form, which is 1.1. Hidden while no number is set.
 */
export function AskWhatsApp({ label = "שאלה? כתבו לנו", size = "xs", block, className }: AskWhatsAppProps) {
  const href = whatsappHref();
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        buttonVariants({ variant: "soft", size, block }),
        size === "md" && "gap-gutter-sm",
        "shrink-0",
        className,
      )}
    >
      <Icon name="chat" className="text-title-md text-light-tertiary" />
      <span>{label}</span>
    </a>
  );
}
