import { brandIcon, brandName } from "@/lib/brands";
import { cn } from "@/lib/cn";

export function BrandIcon({
  brand,
  className,
  decorative = false,
}: {
  brand: string;
  className?: string;
  decorative?: boolean;
}) {
  return (
    <img
      src={brandIcon(brand)}
      alt={decorative ? "" : brandName(brand)}
      width={60}
      height={40}
      className={cn("h-10 w-15 object-contain", className)}
    />
  );
}
