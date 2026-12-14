import type { ComponentProps } from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

/** Selectable tile colors shared by calendar days, pickup slots and day chips. */
export const choiceVariants = cva("", {
  variants: {
    state: {
      selected: "bg-light-primary text-light-on-primary",
      idle: "bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low blush:border-light-outline/60",
      disabled: "bg-light-surface-container text-light-on-surface-variant line-through cursor-not-allowed",
    },
    shape: {
      /** Calendar day. */
      day: "h-11 rounded font-mono text-mono-sm tabular-nums blush:text-label-md blush:font-normal",
      /** Pickup time. */
      slot: "inline-flex items-center justify-center rounded-md px-gutter-md py-gutter-sm font-mono text-mono-sm tabular-nums blush:min-h-11 blush:rounded-full blush:text-label-md blush:font-normal",
      /** Rounded filter chip. */
      chip: "rounded-full px-gutter-md py-gutter-sm font-label text-label-md blush:inline-flex blush:items-center blush:min-h-11 blush:font-normal",
    },
  },
});

type ChoiceProps = Omit<ComponentProps<"button">, "disabled"> & {
  state: "selected" | "idle" | "disabled";
  shape: "day" | "slot" | "chip";
};

export function Choice({ state, shape, className, ...props }: ChoiceProps) {
  return (
    <button
      type="button"
      disabled={state === "disabled"}
      aria-pressed={state === "selected"}
      className={cn(choiceVariants({ state, shape }), className)}
      {...props}
    />
  );
}
