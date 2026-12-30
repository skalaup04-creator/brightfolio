import { processAppliesTo, processStages } from "@/lib/site-content";
import { Reveal, SectionHeading } from "./reveal";
import { ProjectMedia } from "./project-media";

export function Process() {
  return (
    <section id="process" className="studio-section bg-ink text-ink-foreground">
      <div className="container-site">
        <SectionHeading
          tone="dark"
          eyebrow="Our Three-Stage Design Process"
          title="From Concept to Production"
          subtitle="A structured workflow ensuring design clarity, technical accuracy and fabrication readiness."
        />
        <ol className="section-grid grid gap-10 lg:grid-cols-3 lg:gap-7">
          {processStages.map((stage, index) => (
            <li key={stage.number}>
              <Reveal
                delay={index * 80}
                className="grid items-center gap-6 sm:grid-cols-2 lg:block"
              >
                <ProjectMedia
                  src={stage.image}
                  alt={stage.imageAlt}
                  className="aspect-[3/2] rounded-lg sm:aspect-[4/3] lg:aspect-[3/2]"
                />
                <div className="lg:mt-7">
                  <p className="label-tech flex items-center gap-4 text-gold-light">
                    Stage {stage.number}
                    <span aria-hidden="true" className="h-px flex-1 bg-gold/30" />
                  </p>
                  <h3 className="mt-4 text-[clamp(1.45rem,1.9vw,2rem)] leading-tight lg:min-h-[2.5em]">
                    {stage.title}
                  </h3>
                  <p className="mt-3 leading-relaxed text-ink-muted">{stage.description}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
        <Reveal className="mt-12 border-t border-ink-foreground/15 pt-7 xl:flex xl:items-center xl:gap-8">
          <p className="label-tech shrink-0 text-gold-light">This workflow applies to</p>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm xl:mt-0">
            {processAppliesTo.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
