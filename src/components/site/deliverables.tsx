import { cn } from "@/lib/utils";

export function Deliverables({ items, className }: { items: string[]; className?: string }) {
  return (
    <ol className={cn("space-y-2", className)}>
      {items.map((item, index) => (
        <li key={item} className="grid grid-cols-[1.5rem_minmax(0,1fr)] text-sm leading-snug">
          <span className="font-semibold text-gold-deep">{index + 1}.</span>
          <span>{item}</span>
        </li>
      ))}
    </ol>
  );
}
