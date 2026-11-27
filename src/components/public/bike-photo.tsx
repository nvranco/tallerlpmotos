import { Gallery, type GalleryPhoto } from "@/components/gallery";

/** La foto de la moto en grande, arriba del historial. Se toca para verla completa. */
export function BikePhoto({ photo, name }: { photo: GalleryPhoto; name: string }) {
  return <Gallery photos={[photo]} label={name} large />;
}
