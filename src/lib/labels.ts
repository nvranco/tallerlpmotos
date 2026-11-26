import type { JobStatus } from "@/db/schema";

export const STATUS_LABEL: Record<JobStatus, string> = {
  en_taller: "En el taller",
  finalizado: "Finalizado",
  entregado: "Entregado",
};
