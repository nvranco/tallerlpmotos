import { Search } from "lucide-react";
import { useEffect, useRef } from "react";
import { Input } from "@/components/ui/field";
import { formatSearchQuery } from "@/lib/plate";
import { reformatInput } from "@/lib/reformat-input";

export function SearchField({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const report = useRef(onChange);
  // Lo escrito antes de que cargara la página está en el campo pero todavía no filtra.
  useEffect(() => {
    if (ref.current?.value) report.current(formatSearchQuery(ref.current.value));
  }, []);

  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-faint"
        aria-hidden
      />
      <Input
        ref={ref}
        type="search"
        value={value}
        onChange={(e) => onChange(reformatInput(e.target, formatSearchQuery))}
        placeholder={placeholder}
        aria-label={placeholder}
        autoComplete="off"
        className="pl-11"
      />
    </div>
  );
}
