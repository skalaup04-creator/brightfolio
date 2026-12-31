import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, DraftingCompass, PenTool, Laptop } from "lucide-react";
import { WhatsAppIcon } from "./brand";
import { Button } from "@/components/ui/button";
import { responsiveImage } from "@/lib/responsive-images";
import { designStudies, heroCopy } from "@/lib/site-content";
import { buildServiceWhatsAppUrl, buildWhatsAppUrl } from "@/lib/site-config";

const shortcutIcons = { technical: DraftingCompass, branding: PenTool, web: Laptop };
const count = designStudies.length;

export function Hero() {
  const [active, setActive] = useState(0);
  const hero = useRef<HTMLElement>(null);
  const message = useRef<HTMLDivElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const touch = useRef<{ id: number; x: number; y: number } | null>(null);
  const blockTapUntil = useRef(0);
  const step = useCallback((delta: number) => {
    setActive((index) => (index + delta + count) % count);
  }, []);
  const study = designStudies[active]!;
  const { copy, service } = study;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const entrance = message.current?.animate?.(
      [
        { opacity: 0.35, transform: "translateY(9px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 360, easing: "ease-out" },
    );
    return () => entrance?.cancel();
  }, [active]);

  useEffect(() => {
    const section = hero.current!;
    const arrows = controls.current!;
    const onKey = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.isComposing ||
        !["ArrowLeft", "ArrowRight"].includes(event.key)
      )
        return;
      const target = event.target;
      if (
        target instanceof Element &&
        target !== document.body &&
        ((!section.contains(target) && !target.closest(".studio-header")) ||
          target.closest("input, textarea, select, [contenteditable], [role=slider]"))
      )
        return;
      const bounds = section.getBoundingClientRect();
      if (
        bounds.bottom < window.innerHeight * 0.45 ||
        bounds.top > window.innerHeight * 0.55 ||
        document.querySelector('[role="dialog"], #menu-toggle[aria-expanded="true"]')
      )
        return;
      event.preventDefault();
      if (!event.repeat) step(event.key === "ArrowRight" ? 1 : -1);
    };

    // Only intercept wheel gestures on the two arrow buttons. Ignore trackpad inertia.
    let last = -Infinity,
      distance = 0,
      moved = false;
    const onWheel = (event: WheelEvent) => {
      if (
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        !(event.target instanceof Element) ||
        !event.target.closest("button")
      )
        return;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (!delta) return;
      event.preventDefault();
      if (event.timeStamp - last > 180) {
        moved = false;
        distance = 0;
      }
      last = event.timeStamp;
      if (moved) return;
      distance += event.deltaMode === 0 ? delta : delta * 40;
      if (Math.abs(distance) >= 12) {
        moved = true;
        step(Math.sign(distance));
      }
    };
    window.addEventListener("keydown", onKey);
    arrows.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("keydown", onKey);
      arrows.removeEventListener("wheel", onWheel);
    };
  }, [step]);

  return (
    <section
      ref={hero}
      id="home"
      className="studio-hero"
      aria-labelledby="studio-title"
      aria-roledescription="carousel"
      onPointerDown={(event) => {
        blockTapUntil.current = 0;
        touch.current =
          event.pointerType === "touch" && event.isPrimary
            ? { id: event.pointerId, x: event.clientX, y: event.clientY }
            : null;
      }}
      onPointerCancel={() => {
        touch.current = null;
      }}
      onPointerUp={(event) => {
        const start = touch.current;
        touch.current = null;
        if (!start || event.pointerId !== start.id) return;
        const dx = event.clientX - start.x,
          dy = event.clientY - start.y;
        // Android can consume the first tap after a fast swipe to stop momentum.
        // Activate the arrow on release and suppress the following compatibility click.
        const arrow = event.target instanceof Element ? event.target.closest("button") : null;
        if (arrow && controls.current?.contains(arrow) && Math.hypot(dx, dy) < 10) {
          blockTapUntil.current = event.timeStamp + 500;
          arrow.click();
          return;
        }
        if (Math.abs(dx) < Math.max(44, Math.abs(dy) * 1.5)) return;
        blockTapUntil.current = event.timeStamp + 500;
        step(dx < 0 ? 1 : -1);
      }}
      onClickCapture={(event) => {
        if (event.detail && event.timeStamp < blockTapUntil.current) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
    >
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
        <div className="hero-copy hero-intro">
          <div ref={message}>
            <h1 id="studio-title">
              {copy.heading} <br />
              <span className="text-gold">{copy.accent}</span> {copy.secondLine}
            </h1>
            <p className="hero-description">{copy.description}</p>
          </div>
          <div
            className="study-controls"
            ref={controls}
            role="group"
            aria-label="Featured design studies"
          >
            <button type="button" onClick={() => step(-1)} aria-label="Previous design study">
              <ArrowLeft size={21} aria-hidden="true" />
            </button>
            <div className="study-caption" aria-live="polite" aria-atomic="true">
              <span className="study-count">
                <b>{String(active + 1).padStart(2, "0")}</b>
                <span aria-hidden="true" /> <span className="sr-only"> of </span>
                {String(count).padStart(2, "0")}
              </span>
              {study.title}
            </div>
            <button type="button" onClick={() => step(1)} aria-label="Next design study">
              <ArrowRight size={21} aria-hidden="true" />
            </button>
          </div>
          <div className="hero-actions">
            <Button asChild variant="gold" size="xl">
              <a
                href={service ? buildServiceWhatsAppUrl(service.title) : buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon /> {copy.enquiry}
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
        </div>
      </div>
    </section>
  );
}
