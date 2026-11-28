import Link from "next/link";
import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/** Pill buttons from the prototype. Sizes match its three recurring paddings. */
export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-gutter-xs rounded-full font-label disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-light-primary text-light-on-primary hover:bg-light-primary-container",
        tonal:
          "bg-light-primary-container text-light-on-primary-container hover:bg-light-primary hover:text-light-on-primary",
        outline:
          "bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low",
        soft: "bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container",
      },
      size: {
        xs: "px-gutter-sm py-gutter-xs text-label-sm",
        sm: "px-gutter-md py-gutter-xs text-label-sm",
        md: "px-gutter-md py-gutter-sm text-label-md",
        lg: "px-gutter-lg py-gutter-md text-label-lg",
      },
      block: { true: "w-full" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type Variants = VariantProps<typeof buttonVariants>;

export function Button({
  variant,
  size,
  block,
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & Variants) {
  return <button type={type} className={cn(buttonVariants({ variant, size, block }), className)} {...props} />;
}

export function ButtonLink({ variant, size, block, className, ...props }: ComponentProps<typeof Link> & Variants) {
  return <Link className={cn(buttonVariants({ variant, size, block }), className)} {...props} />;
}
