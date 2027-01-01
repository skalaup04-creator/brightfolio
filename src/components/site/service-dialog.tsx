import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { WhatsAppIcon } from "./brand";
import { Deliverables } from "./deliverables";
import { ServiceShare } from "./service-share";
import { PlanComparison } from "./plan-comparison";
import { Button } from "@/components/ui/button";
import { responsiveImage } from "@/lib/responsive-images";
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
      <DialogContent
        className={`service-dialog grid max-h-[92svh] w-[calc(100%-1.5rem)] max-w-4xl gap-0 overflow-y-auto rounded-xl p-0 sm:rounded-xl ${active.comparison ? "grid-cols-1" : "md:grid-cols-2"} [&>button]:right-3 [&>button]:top-3 [&>button]:rounded-full [&>button]:bg-background [&>button]:p-2.5 [&>button]:opacity-100`}
      >
        <div className="service-viewport contents">
          {active.comparison ? (
            <PlanComparison service={active} />
          ) : (
            <img
              {...responsiveImage(active.image, "(min-width: 768px) 960px, 150vw")}
              alt={active.imageAlt}
              data-service={active.id}
              width={1216}
              height={912}
              className="aspect-[4/3] w-full object-cover md:aspect-auto md:h-full"
            />
          )}
          <div className="service-copy p-6 sm:p-9">
            <p className="label-tech text-gold-deep">Service {active.number}</p>
            <DialogTitle className="mt-3 font-display text-3xl font-semibold leading-tight">
              {active.title}
            </DialogTitle>
            <DialogDescription className="mt-4 text-base leading-relaxed text-muted-foreground">
              {active.description}
            </DialogDescription>

            <p className="label-tech mt-8 text-muted-foreground">Deliverables</p>
            <Deliverables items={active.deliverables} className="mt-4 space-y-3" />

            {active.usesProcess ? (
              <p className="mt-6 border-l-2 border-gold pl-4 text-sm leading-relaxed text-muted-foreground">
                Our three stages cover concept, client approval and production.
              </p>
            ) : null}

            <Button asChild variant="gold" size="cta" className="mt-8 w-full">
              <a
                href={buildServiceWhatsAppUrl(active.title)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon />
                Enquire on WhatsApp
              </a>
            </Button>
            {active.guide && (
              <a
                href={active.guide.path}
                className="mt-4 block text-sm font-semibold text-gold-deep underline underline-offset-4"
              >
                {active.guide.linkLabel}
              </a>
            )}
            <ServiceShare service={active} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
