import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { WhatsAppIcon } from "./brand";
import { Deliverables } from "./deliverables";
import { Button } from "@/components/ui/button";
import type { Service } from "@/lib/site-content";
import { buildServiceWhatsAppUrl } from "@/lib/site-config";

export default function ServiceDialog({
  active,
  onClose,
}: {
  active: Service;
  onClose: () => void;
}) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="grid max-h-[92svh] w-[calc(100%-1.5rem)] max-w-4xl gap-0 overflow-y-auto rounded-none p-0 sm:rounded-none md:grid-cols-2 [&>button]:right-3 [&>button]:top-3 [&>button]:rounded-full [&>button]:bg-background [&>button]:p-2.5 [&>button]:opacity-100">
        <img
          src={active.image}
          alt={active.imageAlt}
          width={1216}
          height={912}
          className="aspect-[4/3] w-full object-cover md:aspect-auto md:h-full"
        />
        <div className="p-6 sm:p-9">
          <p className="label-tech text-gold-deep">Service {active.number}</p>
          <DialogTitle className="mt-3 font-display text-4xl font-normal leading-tight">
            {active.title}
          </DialogTitle>
          <DialogDescription className="mt-4 text-base leading-relaxed text-muted-foreground">
            {active.description}
          </DialogDescription>

          <p className="label-tech mt-8 text-muted-foreground">Deliverables</p>
          <Deliverables items={active.deliverables} className="mt-4 space-y-3" />

          {active.usesProcess ? (
            <p className="mt-6 border-l-2 border-gold pl-4 text-sm leading-relaxed text-muted-foreground">
              Delivered through our three-stage process: concept, client approval and production.
            </p>
          ) : null}

          <Button asChild variant="whatsapp" size="cta" className="mt-8 w-full">
            <a
              href={buildServiceWhatsAppUrl(active.title)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon />
              Enquire on WhatsApp
            </a>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
