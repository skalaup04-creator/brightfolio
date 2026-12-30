import { useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  DraftingCompass,
  PenTool,
  Laptop,
} from "lucide-react";
import { WhatsAppIcon } from "./brand";

import { Button } from "@/components/ui/button";
import { responsiveImage } from "@/lib/responsive-images";
import { designStudies, heroCopy } from "@/lib/site-content";
import { buildServiceWhatsAppUrl, buildWhatsAppUrl } from "@/lib/site-config";

const shortcutIcons = { technical: DraftingCompass, branding: PenTool, web: Laptop };

export function Hero() {
  const [active, setActive] = useState(0);
  const step = (delta: number) =>
    setActive((index) => (index + delta + designStudies.length) % designStudies.length);
  const study = designStudies[active]!;
  const copy = "copy" in study ? study.copy : heroCopy;
  const service = "service" in study ? study.service : null;

  return (
    <section id="home" className="studio-hero" aria-labelledby="studio-title">
      <img
        className="hero-image"
        data-secondary={active !== 0}
        data-service={service?.id}
        {...responsiveImage(study.image, service ? "max(100vw, 175svh)" : "100vw")}
        alt={study.alt}
        onLoad={({ currentTarget }) => {
          if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            currentTarget.animate?.([{ opacity: 0.35 }, {}], { duration: 460, easing: "ease-out" });
          }
        }}
        fetchPriority="high"
        width={1920}
        height={1088}
      />
      <div className="container-site hero-layout">
        <div className={service ? "hero-copy" : "hero-copy hero-intro"}>
          {"eyebrow" in copy && <p className="label-tech hero-kicker">{copy.eyebrow}</p>}
          <h1 id="studio-title">
            {copy.heading} <br />
            {service ? (
              <>
                {copy.secondLine} <em>{copy.accent}</em>
              </>
            ) : (
              <>
                <span className="text-gold">{copy.accent}</span> {copy.secondLine}
              </>
            )}
          </h1>
          <p className="hero-description">{copy.description}</p>
          <div className="hero-actions">
            <Button asChild variant="gold" size="xl">
              <a
                href={service ? buildServiceWhatsAppUrl(service.title) : buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
              >
                {!service && <WhatsAppIcon />}
                {copy.enquiry} {service && <ArrowUpRight aria-hidden="true" />}
              </a>
            </Button>
            <Button asChild variant="outlineLight" size="xl">
              <a href={service ? `#${service.id}` : "#services"}>
                {copy.services} <ArrowDown aria-hidden="true" />
              </a>
            </Button>
          </div>
        </div>
        <nav className="hero-shortcuts" aria-label="Explore service categories">
          {heroCopy.shortcuts.map(({ icon, label, href }, index) => {
            const Icon = shortcutIcons[icon];
            return (
              <a key={href} href={href}>
                <Icon aria-hidden="true" strokeWidth={1.35} />
                <span>
                  <b aria-hidden="true">0{index + 1}.</b> {label}
                </span>
                <ArrowRight aria-hidden="true" strokeWidth={1.5} />
              </a>
            );
          })}
        </nav>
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
