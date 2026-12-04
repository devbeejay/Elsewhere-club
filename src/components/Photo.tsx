import type { ComponentProps } from "react";
import { photos, type PhotoId } from "../data/photos.ts";

interface PhotoProps extends Omit<ComponentProps<"img">, "src" | "srcSet" | "alt"> {
  id: PhotoId;
  /** How wide the photo is on screen, so the browser picks the smallest file that stays sharp. */
  sizes: string;
  /** For photos that repeat something already said in text beside them. */
  decorative?: boolean;
  /** For the main photo at the top of a page. Everything else loads as it comes into view. */
  priority?: boolean;
}

const file = (id: PhotoId, width: number) => `/photos/${id}-${width}.webp`;

export function Photo({ id, decorative = false, priority = false, style, ...props }: PhotoProps) {
  const photo = photos[id];
  return (
    <img
      {...props}
      // `loading` and `fetchPriority` come before the sources, so they apply from the first request.
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      srcSet={photo.widths.map((width) => `${file(id, width)} ${width}w`).join(", ")}
      src={file(id, photo.width)}
      alt={decorative ? "" : photo.alt}
      width={photo.width}
      height={photo.height}
      style={{ backgroundColor: photo.color, ...style }}
    />
  );
}
