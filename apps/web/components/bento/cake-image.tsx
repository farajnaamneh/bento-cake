import Image from "next/image";
import { cn } from "@/lib/utils";
import { Icon } from "./icon";

/** What the image needs: works for API cakes (@bento/shared) and the demo data. */
export type CakeImageData = { name: string; imageUrl: string | null };

type CakeImageProps = {
  cake: CakeImageData;
  width: number;
  height: number;
  sizes?: string;
  priority?: boolean;
  /** Size, shape and border classes. Applied to the photo or to the placeholder. */
  className: string;
};

/** Cake photo, or the default image (soft placeholder with a cake icon) when the cake has no photo (story 1). */
export function CakeImage({ cake, width, height, sizes, priority, className }: CakeImageProps) {
  if (!cake.imageUrl) {
    return (
      <div
        role="img"
        aria-label={cake.name}
        className={cn("flex items-center justify-center bg-light-surface-container", className)}
      >
        <Icon name="cake" className="text-headline-lg text-light-outline-variant" />
      </div>
    );
  }
  return (
    <Image
      src={cake.imageUrl}
      alt={cake.name}
      width={width}
      height={height}
      sizes={sizes}
      priority={priority}
      className={cn("object-cover bg-light-surface-container", className)}
    />
  );
}
