import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { portfolioCopy, type PortfolioItem } from "@/lib/site-content";

export default function ProjectDialog({
  openItem,
  onClose,
  step,
}: {
  openItem: PortfolioItem;
  step: (direction: 1 | -1) => void;
  onClose: () => void;
}) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1);
          if (event.key === "ArrowLeft") step(-1);
        }}
        className="max-h-[92svh] overflow-y-auto w-[calc(100%-1.5rem)] max-w-5xl gap-0 rounded-xl border-0 bg-ink p-0 text-ink-foreground sm:rounded-xl [&>button]:right-3 [&>button]:top-3 [&>button]:rounded-full [&>button]:bg-ink [&>button]:p-2.5 [&>button]:text-ink-foreground [&>button]:opacity-100"
      >
        <img
          src={openItem.image}
          alt={openItem.alt}
          className="max-h-[65svh] w-full object-contain"
        />
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-6">
          <div className="min-w-0">
            <DialogDescription className="label-tech text-gold">
              {openItem.category} · {openItem.inHouse ? portfolioCopy.inHouse : portfolioCopy.study}
            </DialogDescription>
            <DialogTitle className="mt-1 font-display text-xl font-semibold sm:text-2xl">
              {openItem.title}
            </DialogTitle>
            {openItem.description && (
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-muted">
                {openItem.description}
              </p>
            )}
          </div>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous image"
              className="flex size-11 rounded-full cursor-pointer items-center justify-center border border-ink-foreground/30 transition-colors hover:border-gold hover:text-gold"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next image"
              className="flex size-11 rounded-full cursor-pointer items-center justify-center border border-ink-foreground/30 transition-colors hover:border-gold hover:text-gold"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
