import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "./icon";

type InfoNoteProps = {
  icon: string;
  iconClassName?: string;
  title?: string;
  className?: string;
  children: ReactNode;
};

/** Soft box with a leading icon: hints, SMS notice, cancellation policy. */
export function InfoNote({ icon, iconClassName, title, className, children }: InfoNoteProps) {
  const text = <p className="font-body text-body-md text-light-on-surface-variant text-pretty">{children}</p>;
  return (
    <div
      className={cn(
        "w-full bg-light-surface-container-low border border-light-outline-variant rounded-lg blush:border-transparent p-gutter-md flex items-start gap-gutter-sm",
        className,
      )}
    >
      <Icon name={icon} className={cn("text-title-md text-light-on-surface-variant shrink-0", iconClassName)} />
      {title ? (
        <div className="flex flex-col gap-gutter-xs">
          <h3 className="font-label text-label-md text-light-on-surface">{title}</h3>
          {text}
        </div>
      ) : (
        text
      )}
    </div>
  );
}
