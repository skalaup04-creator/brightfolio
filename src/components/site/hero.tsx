import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";
import { designStudies, heroCopy } from "@/lib/site-content";
import { buildServiceWhatsAppUrl, buildWhatsAppUrl } from "@/lib/site-config";
import { WhatsAppIcon } from "./brand";
import { PlanComparison } from "./plan-comparison";
import { responsiveImage } from "@/lib/responsive-images";

const count = designStudies.length;

const icons = {
  technical: (
    <>
      <path d="M30 7V2m-5 17L9 49l4 3 17-29 17 29 4-3-16-30M12 51l-2 5m38-5 2 5M30 21v8" />
      <circle cx="30" cy="14" r="7" />
      <circle cx="30" cy="14" r="1.8" fill="currentColor" stroke="none" />
      <path className="hero-g" d="M9 36q21 12 42 0M30 38v7" />
    </>
  ),
  branding: (
    <>
      <path d="M30 6 13.5 34l10 14h13l10-14L30 6Zm0 2v21m-8 20v5h16v-5M16 37l8 3m20-3-8 3" />
      <circle cx="30" cy="32" r="3.5" />
      <path d="M6 27C6 16 16 6 27 6m6 0c11 0 21 10 21 21" className="hero-g" />
      <path className="hero-g" d="M27 3h6v6h-6zM3 27h5v5H3zm49 0h5v5h-5z" />
    </>
  ),
  web: (
    <>
      <rect x="7" y="9" width="46" height="34" rx="2.5" />
      <path d="M7 43h46l5 7q0 2-3 2H5q-3 0-3-2ZM26 47h8" />
      <path d="m22 20-7 6 7 6m16-12 7 6-7 6M33 17l-6 18" className="hero-g" />
    </>
  ),
};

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
      tabIndex={-1}
      className="studio-hero"
      aria-labelledby="studio-title"
      aria-roledescription="carousel"
      onPointerDown={(event) => {
        blockTapUntil.current = 0;
        touch.current =
          event.pointerType === "touch" &&
          event.isPrimary &&
          !(event.target instanceof Element && event.target.closest("input[type=range]"))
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
      {!service?.comparison && (
        <div className="hero-scene" data-study={service?.id ?? "studio"}>
          <img
            {...responsiveImage(study.image, "100vw")}
            data-secondary={active !== 0}
            fetchPriority="high"
            width={1672}
            height={941}
            alt={study.alt}
            onLoad={({ currentTarget }) => {
              if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                currentTarget.animate?.([{ opacity: 0.35 }, {}], {
                  duration: 460,
                  easing: "ease-out",
                });
              }
            }}
          />
        </div>
      )}
      <div className="hero-stage" data-comparison={service?.comparison ? "" : undefined}>
        {service?.comparison && <PlanComparison service={service} />}
        <div className="hero-copy">
          <div ref={message} className="hero-message">
            <h1 id="studio-title">
              <span>{copy.heading}</span>{" "}
              <span>
                <em>{copy.accent}</em> {copy.secondLine}
              </span>
            </h1>
            <p>{copy.description}</p>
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
            <a
              className="hero-action hero-gold"
              href={service ? buildServiceWhatsAppUrl(service.title) : buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon className="hero-wa" />
              {copy.enquiry}
            </a>
            <a className="hero-action hero-outline" href={service ? `#${service.id}` : "#services"}>
              {copy.services} <ArrowDown size="1.2em" aria-hidden="true" />
            </a>
          </div>
        </div>
        <nav className="hero-shortcuts" aria-label="Featured services">
          {heroCopy.shortcuts.map(({ icon, label, href }, index) => {
            const [first, second] = label.split(" & ");
            return (
              <a className="hero-shortcut" key={href} href={href} aria-label={label}>
                <svg className="hero-pict" viewBox="0 0 60 60" aria-hidden="true">
                  {icons[icon]}
                </svg>
                <span className="hero-title">
                  <b>0{index + 1}.</b> {first} &amp;
                  <br /> {second}
                </span>
                <span className="hero-go">
                  <ArrowRight strokeWidth={1.7} aria-hidden="true" />
                </span>
              </a>
            );
          })}
        </nav>
      </div>
    </section>
  );
}
