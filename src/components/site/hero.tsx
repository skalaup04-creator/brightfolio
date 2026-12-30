import { useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { responsiveImage } from "@/lib/responsive-images";
import { designStudies, heroCopy } from "@/lib/site-content";
import { buildServiceWhatsAppUrl, buildWhatsAppUrl } from "@/lib/site-config";

export function Hero() {
  const [active, setActive] = useState(0);
  const study = designStudies[active]!;
  const copy = "copy" in study ? study.copy : heroCopy;
  const service = "service" in study ? study.service : null;
  const step = (delta: number) =>
    setActive((index) => (index + delta + designStudies.length) % designStudies.length);

  return (
    <section id="home" className="studio-hero" aria-labelledby="studio-title">
      <img
        className="hero-image"
        data-secondary={active !== 0}
        data-service={service?.id}
        {...responsiveImage(study.image, service ? "max(100vw, 175svh)" : "100vw")}
        alt={study.alt}
        fetchPriority="high"
        width={1920}
        height={1088}
      />
      <div className="container-site hero-layout">
        <div className="hero-copy">
          <p className="label-tech hero-kicker">{copy.eyebrow}</p>
          <h1 id="studio-title">
            {copy.heading} <br />
            {copy.secondLine} <em>{copy.accent}</em>
          </h1>
          <p className="hero-description">{copy.description}</p>
          <div className="hero-actions">
            <Button asChild variant="gold" size="xl">
              <a
                href={service ? buildServiceWhatsAppUrl(service.title) : buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
              >
                {copy.enquiry} <ArrowUpRight aria-hidden="true" />
              </a>
            </Button>
            <Button asChild variant="outlineLight" size="xl">
              <a href={service ? `#${service.id}` : "#services"}>
                {copy.services} <ArrowDown aria-hidden="true" />
              </a>
            </Button>
          </div>
        </div>
        <div className="hero-footer">
          <a href="#about" className="discover-link">
            <ArrowDown size={18} aria-hidden="true" />
            {heroCopy.discover}
          </a>
          <div className="study-controls" role="group" aria-label="Featured design studies">
            <div className="study-caption" aria-live="polite" aria-atomic="true">
              <span className="study-count">
                <b>{String(active + 1).padStart(2, "0")}</b>
                <span aria-hidden="true" /> <span className="sr-only"> of </span>
                {String(designStudies.length).padStart(2, "0")}
              </span>
              {study.title}
            </div>
            <div className="study-arrows">
              <button type="button" onClick={() => step(-1)} aria-label="Previous design study">
                <ArrowLeft size={19} />
              </button>
              <button type="button" onClick={() => step(1)} aria-label="Next design study">
                <ArrowRight size={19} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
