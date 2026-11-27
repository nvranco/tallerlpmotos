export const photoUrl = (id: number, size: "full" | "thumb" = "full") =>
  size === "thumb" ? `/api/fotos/${id}?size=thumb` : `/api/fotos/${id}`;

/** La foto marcada como portada; si no hay ninguna, la más nueva. */
export function pickCover<T extends { id: number; isCover: boolean }>(photos: readonly T[]) {
  return photos.find((p) => p.isCover) ?? [...photos].sort((a, b) => b.id - a.id)[0];
}
