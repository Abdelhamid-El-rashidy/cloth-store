import { formatPrice } from "@/lib/money";
import { cn } from "@/lib/utils";

export function Price({
  cents,
  compareAt,
  className
}: {
  cents: number;
  compareAt?: number | null;
  className?: string;
}) {
  const onSale = compareAt != null && compareAt > cents;
  return (
    <span className={cn("inline-flex items-baseline gap-2", className)}>
      <span className={cn(onSale && "text-clay-700")}>{formatPrice(cents)}</span>
      {onSale && (
        <span className="text-sm text-ink-400 line-through">{formatPrice(compareAt!)}</span>
      )}
    </span>
  );
}
