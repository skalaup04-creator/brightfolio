import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";

import { Button } from "@/components/ui/button";
import { responsiveImage } from "@/lib/responsive-images";
import { designStudies, heroCopy } from "@/lib/site-content";
import { buildServiceWhatsAppUrl, buildWhatsAppUrl } from "@/lib/site-config";

const slideDuration = 6000;

function useStudies() {
  const hero = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [interacting, setInteracting] = useState(false);
  const playing = !paused && inView && !interacting;
  const step = useCallback((delta: number) => {
    setActive((index) => (index + delta + designStudies.length) % designStudies.length);
  }, []);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPaused(motion.matches);
    update();
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const section = hero.current!;
    let lastY = window.scrollY;
    let lastStep = -Infinity;
    const update = () => {
      const y = Math.max(0, window.scrollY);
      const height = section.offsetHeight;
      const visible = !document.hidden && y < height * 0.7;
      setInView(visible);
      // Advance after a deliberate downward scroll. A quick swipe counts once,
      // and normal page navigation is never intercepted.
      if (!visible || paused || interacting || y < lastY) {
        lastY = y;
      } else if (y - lastY >= height * 0.14) {
        lastY = y;
        const now = performance.now();
        if (now - lastStep > 500) {
          lastStep = now;
          step(1);
        }
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, [paused, interacting, step]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => step(1), slideDuration);
    return () => window.clearTimeout(timer);
  }, [active, playing, step]);

  return { hero, active, step, paused, setPaused, playing, setInteracting };
}

export function Hero() {
  const { hero, active, step, paused, setPaused, playing, setInteracting } = useStudies();
  const study = designStudies[active]!;
  const copy = "copy" in study ? study.copy : heroCopy;
  const service = "service" in study ? study.service : null;

  return (
    <section ref={hero} id="home" className="studio-hero" aria-labelledby="studio-title">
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
        <div className="hero-copy">
          <p className="label-tech hero-kicker">{copy.eyebrow}</p>
          <h1 id="studio-title">
            {copy.heading} <br />
            {copy.secondLine} <em>{copy.accent}</em>
          </h1>
          <p className="hero-description">{copy.description}</p>
          <div
            className="hero-actions"
            onFocus={() => setInteracting(true)}
            onBlur={() => setInteracting(false)}
            onMouseEnter={() => setInteracting(true)}
            onMouseLeave={(event) =>
              setInteracting(event.currentTarget.contains(document.activeElement))
            }
          >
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
            <div
              className="study-caption"
              aria-live={playing ? "off" : "polite"}
              aria-atomic="true"
            >
              <span className="study-count">
                <b>{String(active + 1).padStart(2, "0")}</b>
                <span aria-hidden="true" /> <span className="sr-only"> of </span>
                {String(designStudies.length).padStart(2, "0")}
              </span>
              {study.title}
            </div>
            <div className="study-arrows">
              <button
                type="button"
                onClick={() => setPaused(!paused)}
                aria-label={paused ? "Play slideshow" : "Pause slideshow"}
              >
                {paused ? <Play size={17} /> : <Pause size={17} />}
              </button>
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
