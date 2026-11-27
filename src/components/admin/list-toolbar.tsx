import { Plus } from "lucide-react";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { SearchField } from "./search";

/** Cabecera de cada listado: el buscador y, debajo, el alta que corresponde. */
export function ListToolbar({
  value,
  onChange,
  placeholder,
  action = { href: "/admin/trabajos/nuevo", label: "Nuevo trabajo" },
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="flex flex-col gap-3">
      <SearchField value={value} onChange={onChange} placeholder={placeholder} />
      <Link href={action.href} className={buttonClass({ size: "lg" })}>
        <Plus aria-hidden />
        <span className="cap-center">{action.label}</span>
      </Link>
    </div>
  );
}
