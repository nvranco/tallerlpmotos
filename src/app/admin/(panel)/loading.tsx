import { LoaderCircle } from "lucide-react";

export default function Loading() {
  return (
    <div role="status" className="grid place-items-center py-24 text-muted">
      <LoaderCircle className="size-8 animate-spin" aria-hidden />
      <span className="sr-only">Cargando</span>
    </div>
  );
}
