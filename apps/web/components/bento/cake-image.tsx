import Image from "next/image";
import type { Cake } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { Icon } from "./icon";

type CakeImageProps = {
  cake: Cake;
  width: number;
  height: number;
  sizes?: string;
  priority?: boolean;
  /** Size, shape and border classes. Applied to the photo or to the placeholder. */
  className: string;
};

/** Cake photo, or a soft placeholder with a cake icon while the cake has no photo yet. */
export function CakeImage({ cake, width, height, sizes, priority, className }: CakeImageProps) {
  if (!cake.imageUrl) {
    return (
      <div
        role="img"
        aria-label={cake.fullName}
        className={cn("flex items-center justify-center bg-light-surface-container", className)}
      >
        <Icon name="cake" className="text-headline-lg text-light-outline-variant" />
      </div>
    );
  }
  return (
    <Image
      src={cake.imageUrl}
      alt={cake.fullName}
      width={width}
      height={height}
      sizes={sizes}
      priority={priority}
      className={cn("object-cover bg-light-surface-container", className)}
    />
  );
}
