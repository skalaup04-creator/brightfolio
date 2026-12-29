import { lazy, Suspense, useState } from "react";
import { ArrowUpRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { services, type Service } from "@/lib/site-content";
import { buildServiceWhatsAppUrl } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { Deliverables } from "./deliverables";
import { ProjectMedia } from "./project-media";
import { Reveal, SectionHeading } from "./reveal";

const ServiceDialog = lazy(() => import("./service-dialog"));

function ServiceCard({ service, onOpen }: { service: Service; onOpen: () => void }) {
  return (
    <article className="group flex h-full flex-col border border-border bg-card transition-[border-color,box-shadow] duration-300 hover:border-foreground/40 hover:shadow-[0_24px_48px_-28px_var(--foreground)]">
      <ProjectMedia src={service.image} alt={service.imageAlt} className="aspect-[4/3]" />

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <h3 className="font-display text-3xl leading-tight">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onOpen();
            }}
            className="cursor-pointer text-left underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-hidden"
            aria-label={`View details: ${service.title}`}
          >
            {service.title}
          </button>
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{service.description}</p>

        <p className="label-tech mt-6 text-muted-foreground">Key deliverables</p>
        <Deliverables items={service.deliverables} className="mt-3" />

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-7">
          <Button asChild variant="ink" size="cta">
            <a
              href={buildServiceWhatsAppUrl(service.title)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => event.stopPropagation()}
              aria-label={`Enquire Now: ${service.title}`}
            >
              Enquire Now
            </a>
          </Button>
          <button
            type="button"
            onClick={onOpen}
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary transition-colors hover:text-gold-deep"
            aria-label={`View details: ${service.title}`}
          >
            Details <ArrowUpRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function Services() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = services.find((service) => service.id === activeId);

  return (
    <section id="services" className="bg-surface py-20 sm:py-28 lg:py-36">
      <div className="container-site">
        <SectionHeading
          eyebrow="Our Services"
          title="Our Expertise"
          subtitle="Complete creative and technical solutions under one roof."
        />

        <ul className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-12">
          {services.map((service, index) => (
            <li
              id={service.id}
              key={service.id}
              className={cn(
                "lg:col-span-4",
                index === services.length - 1 && "md:col-span-2 lg:col-span-4",
              )}
            >
              <Reveal delay={(index % 3) * 80} className="h-full">
                <ServiceCard service={service} onOpen={() => setActiveId(service.id)} />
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
          <ServiceDialog active={active} onClose={() => setActiveId(null)} />
        </Suspense>
      )}
    </section>
  );
}
