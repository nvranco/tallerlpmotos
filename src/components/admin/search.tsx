import { Search } from "lucide-react";
import { Input } from "@/components/ui/field";
import { formatSearchQuery } from "@/lib/plate";

export function SearchField({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-faint"
        aria-hidden
      />
      <Input
        type="search"
        value={value}
        onChange={(e) => onChange(formatSearchQuery(e.target.value))}
        placeholder={placeholder}
        aria-label={placeholder}
        autoComplete="off"
        className="pl-11"
      />
    </div>
  );
}
