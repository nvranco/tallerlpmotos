export const photoUrl = (id: number, size: "full" | "thumb" = "full") =>
  size === "thumb" ? `/api/fotos/${id}?size=thumb` : `/api/fotos/${id}`;
