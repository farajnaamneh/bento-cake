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
  /**
   * Fill the frame even for a photo on white (crops its edges). For small thumbnails: the white padding is a
   * percentage of the parent's width, so in a wide row it would shrink the photo to a few pixels.
   */
  cover?: boolean;
};

/** Product photos shot on a white background. They are shown whole on white, so nothing is cut off. */
const WHITE_PHOTOS = "/images/products/";

/**
 * Cake photo, or the default image (soft placeholder with a cake icon) when the cake has no photo (story 1).
 * A photo under WHITE_PHOTOS is fitted inside the frame (trays and boxes keep their ends); others fill it.
 */
export function CakeImage({ cake, width, height, sizes, priority, className, cover = false }: CakeImageProps) {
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
      className={cn(
        !cover && cake.imageUrl.startsWith(WHITE_PHOTOS) ? "object-contain bg-white p-[4%]" : "object-cover bg-light-surface-container",
        className,
      )}
    />
  );
}
