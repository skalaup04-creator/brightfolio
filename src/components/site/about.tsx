import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { aboutCopy, aboutImage, teklaService } from "@/lib/site-content";
import { Reveal } from "./reveal";
import { ProjectMedia } from "./project-media";

export function About() {
  return (
    <section id="about" className="studio-section" aria-labelledby="about-title">
      <div className="container-site about-layout">
        <Reveal className="about-heading">
          <p className="label-tech flex items-center gap-3 text-gold-deep">
            <span className="h-px w-10 bg-current" aria-hidden="true" />
            {aboutCopy.eyebrow}
          </p>
          <h2 id="about-title" className="section-title">
            {aboutCopy.heading} <em className="accent-type">{aboutCopy.accent}</em>
          </h2>
        </Reveal>
        <Reveal className="about-study">
          <figure>
            <ProjectMedia src={aboutImage} alt={aboutCopy.imageAlt} />
            <figcaption>
              <span className="label-tech">{aboutCopy.imageLabel}</span>
              {aboutCopy.caption}
            </figcaption>
          </figure>
        </Reveal>
        <Reveal className="about-detail" delay={75}>
          <p>{aboutCopy.intro}</p>
          <p>{aboutCopy.detail}</p>
          <div className="about-actions">
            <Button asChild variant="ink" size="cta">
              <a href="#portfolio">
                {aboutCopy.portfolio}{" "}
                <ArrowUpRight aria-hidden="true" className="text-gold-light" />
              </a>
            </Button>
            <a href={`#${teklaService.id}`} className="steel-link">
              {aboutCopy.steel} <ArrowDown aria-hidden="true" size={17} />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
