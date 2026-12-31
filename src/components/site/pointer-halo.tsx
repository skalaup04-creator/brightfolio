import { useEffect, useRef } from "react";

import { pointerCurrent } from "./pointer-current";

// Draw an inset, irregular wire around the whole control. Only rebuild it when
// the shape changes; CSS moves the live highlights around the wire on hover.
function controlSparks(svg: SVGSVGElement) {
  const edge = svg.querySelector("rect")!;
  const wire = svg.querySelector("path")!;
  let shape = "";
  return (box: DOMRect, radius: string) => {
    const { width, height, left, top } = box;
    svg.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    const next = `${width}/${height}/${radius}`;
    if (shape === next) return;
    svg.setAttribute("width", String(width));
    svg.setAttribute("height", String(height));
    const limit = Math.min(width, height) / 2;
    const corner = parseFloat(radius) * (radius.includes("%") ? limit / 50 : 1);
    edge.setAttribute("rx", String(Math.max(0, Math.min(corner || 0, limit) - 3)));
    edge.setAttribute("width", String(Math.max(0, width - 6)));
    edge.setAttribute("height", String(Math.max(0, height - 6)));
    wire.removeAttribute("d");
    if (limit < 5 || !edge.getTotalLength || !svg.getClientRects().length) {
      shape = "";
      return;
    }
    shape = next;
    const length = edge.getTotalLength();
    const count = Math.min(420, Math.ceil(length / 2.8));
    let path = "";
    for (let i = 0; i < count; i++) {
      const p = edge.getPointAtLength((i * length) / count);
      const x = p.x + 1.6 * Math.sin(i * 2.07);
      const y = p.y + 1.6 * Math.cos(i * 2.43);
      path += (i ? " L " : "M ") + x.toFixed(1) + " " + y.toFixed(1);
    }
    if (path) wire.setAttribute("d", path + " Z");
  };
}

/** Replace the arrow only while a real mouse is driving the gold ring. */
export function PointerHalo() {
  const layer = useRef<HTMLDivElement>(null);
  const halo = useRef<HTMLDivElement>(null);
  const trail = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const current = pointerCurrent(trail.current!);
    const surface = layer.current!;
    const sparks = controlSparks(surface.querySelector<SVGSVGElement>(".control-sparks")!);
    const node = halo.current!;
    const ripple = node.querySelector("span")!;
    const enabled = window.matchMedia(
      "(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)",
    );
    let frame = 0;
    let x = 0,
      y = 0;
    const hide = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      current.clear();
      document.documentElement.removeAttribute("data-gold-cursor");
      surface.style.clipPath = "";
      delete surface.dataset["visible"];
      delete surface.dataset["interactive"];
      ripple.getAnimations?.().forEach((animation) => animation.cancel());
    };
    // Mask both the arc and the click ripple to the actual hit area, including rounded corners.
    const contain = (target: Element | null) => {
      if (target?.closest("input, textarea, select, [contenteditable=true], iframe, :disabled")) {
        hide();
        return false;
      }
      const control = target?.closest("a[href], button, summary, [role=button]");
      surface.toggleAttribute("data-interactive", Boolean(control));
      let clip = "";
      if (control) {
        const box = control.getBoundingClientRect();
        const { top, right, bottom, left } = box;
        const radius = getComputedStyle(control).borderRadius || "0px";
        sparks(box, radius);
        clip = `inset(${top}px calc(100% - ${right}px) calc(100% - ${bottom}px) ${left}px round ${radius})`;
      }
      surface.style.clipPath = clip;
      return true;
    };
    const refresh = () => {
      if (frame || !surface.dataset["visible"]) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        contain(document.elementFromPoint(x, y));
      });
    };
    const move = (event: PointerEvent) => {
      if (!enabled.matches || event.pointerType !== "mouse") {
        if (surface.dataset["visible"]) hide();
        return;
      }
      x = event.clientX;
      y = event.clientY;
      // Render before measuring the SVG, including a first move directly onto a link.
      if (!surface.dataset["visible"]) surface.dataset["visible"] = "true";
      if (!contain(event.target instanceof Element ? event.target : null)) return;
      if (event.type === "pointermove") current.move(x, y);
      surface.style.setProperty("--pointer-x", x + "px");
      surface.style.setProperty("--pointer-y", y + "px");
      document.documentElement.toggleAttribute("data-gold-cursor", true);
    };
    const press = (event: PointerEvent) => {
      move(event);
      if (!surface.dataset["visible"] || event.button !== 0) return;
      ripple.animate(
        [
          { transform: "scale(0.5)", opacity: 1 },
          { transform: "scale(2.4)", opacity: 0 },
        ],
        { duration: 470, easing: "ease-out" },
      );
    };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const feedback = (event: MouseEvent) => {
      if (reduced.matches || !(event.target instanceof Element)) return;
      const control = event.target.closest<HTMLElement>("button, a[href]");
      if (!control?.animate || control.matches(".logo-trigger")) return;
      if (control.matches(".service-share")) {
        control.animate(
          [
            { boxShadow: "0 0 0 0 #e8b956cf, 0 0 0 0 #e8b95699" },
            { boxShadow: "0 0 0 6px #e8b95644, 0 0 0 1px #e8b95699" },
            { boxShadow: "0 0 0 15px #e8b95600, 0 0 0 9px #e8b95600" },
          ],
          { duration: 580, easing: "ease-out" },
        );
      } else if (control.matches(".talk-effect")) {
        control.animate([{ backgroundPosition: "125% 0" }, { backgroundPosition: "-25% 0" }], {
          duration: 550,
          easing: "ease-out",
        });
      } else {
        control.animate(
          [
            { scale: "0.975", filter: "brightness(1.15)", boxShadow: "0 0 0 1px #ffda8da6" },
            { scale: "1", filter: "brightness(1)", boxShadow: "0 0 0 9px #ffda8d00" },
          ],
          { duration: 340, easing: "cubic-bezier(.16,1,.3,1)" },
        );
      }
    };
    const controller = new AbortController();
    const options = { capture: true, passive: true, signal: controller.signal };
    window.addEventListener("click", feedback, options);
    window.addEventListener("pointermove", move, options);
    window.addEventListener("pointerdown", press, options);
    window.addEventListener("scroll", refresh, options);
    window.addEventListener("resize", refresh, options);
    window.addEventListener("transitionend", refresh, options);
    window.addEventListener("pointercancel", hide, options);
    document.documentElement.addEventListener("pointerleave", hide, { signal: controller.signal });
    window.addEventListener("blur", hide, options);
    window.addEventListener("keydown", hide, options);
    document.addEventListener("visibilitychange", hide, options);
    enabled.addEventListener("change", hide, options);
    return () => {
      controller.abort();
      hide();
    };
  }, []);

  return (
    <div ref={layer} className="pointer-layer" aria-hidden="true">
      <svg className="control-sparks" fill="none" focusable="false">
        <rect x="3" y="3" stroke="#ffe293" strokeOpacity="0.35" />
        <path stroke="#fff4bc" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <svg ref={trail} className="pointer-current" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id="current-light">
            <stop stopColor="#ffc458" stopOpacity=".19" />
            <stop offset="1" stopColor="#ffb832" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle r="108" fill="url(#current-light)" />
        <path
          fill="none"
          stroke="#fff4c3"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path className="pointer-corona" fill="none" stroke="#ffe9a4" strokeLinejoin="round" />
      </svg>
      <div ref={halo} className="pointer-halo" aria-hidden="true">
        <span />
      </div>
    </div>
  );
}
