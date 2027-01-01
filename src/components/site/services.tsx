import { lazy, Suspense, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { services, servicesCopy, type Service } from "@/lib/site-content";
import { buildServiceWhatsAppUrl } from "@/lib/site-config";
import { WhatsAppIcon } from "./brand";
import { ProjectMedia } from "./project-media";
import { PlanComparison } from "./plan-comparison";
import { Reveal, SectionHeading } from "./reveal";
import { ServiceShare } from "./service-share";

const ServiceDialog = lazy(() => import("./service-dialog"));

export function Services() {
  const [active, setActive] = useState<Service | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);

  return (
    <section id="services" className="studio-section bg-surface">
      <div className="container-site">
        <SectionHeading {...servicesCopy} />
        <ul className="service-list section-grid">
          {services.map((service, index) => (
            <li
              key={service.id}
              id={service.id}
              className={service.comparison ? "service-comparison" : undefined}
            >
              <Reveal delay={(index % 3) * 60} className="h-full">
                <article className="service-card" id={service.formerId}>
                  {service.comparison ? (
                    <PlanComparison service={service} />
                  ) : (
                    <ProjectMedia src={service.image} alt={service.imageAlt} />
                  )}
                  <ServiceShare service={service} compact />
                  <div className="service-body">
                    <h3>{service.title}</h3>
                    <p>
                      {service.description}
                      {service.guide?.showOnCard && (
                        <a
                          href={service.guide.path}
                          className="relative z-[1] mt-2 flex min-h-11 items-center gap-1 font-semibold text-gold-deep underline underline-offset-4"
                          data-service-guide={service.id}
                        >
                          {service.guide.linkLabel} <ArrowUpRight size={16} aria-hidden="true" />
                        </a>
                      )}
                    </p>
                    <div className="service-links">
                      <button
                        type="button"
                        aria-haspopup="dialog"
                        aria-label={`View details: ${service.title}`}
                        onClick={(event) => {
                          trigger.current = event.currentTarget;
                          setActive(service);
                        }}
                      >
                        Details <ArrowUpRight size={17} aria-hidden="true" />
                      </button>
                      <Button asChild variant="ink" size="cta">
                        <a
                          href={buildServiceWhatsAppUrl(service.title)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Enquire Now: ${service.title}`}
                        >
                          <WhatsAppIcon className="text-gold-light" /> Enquire Now
                        </a>
                      </Button>
                    </div>
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
      {active && (
        <Suspense
          fallback={
            <span role="status" className="sr-only">
              Loading details…
            </span>
          }
        >
          <ServiceDialog
            active={active}
            onClose={() => {
              setActive(null);
              trigger.current?.focus({ preventScroll: true });
            }}
          />
        </Suspense>
      )}
    </section>
  );
}
