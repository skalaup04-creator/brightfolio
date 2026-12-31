import { useEffect, useRef } from "react";
import { pointerCurrent, sparkCount } from "./pointer-current";

/** A gold-backlit arrow on desktop. Controls and navigation never carry a trail. */
export function PointerHalo() {
  const layer = useRef<HTMLDivElement>(null);
  const trail = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const surface = layer.current!;
    const current = pointerCurrent(trail.current!);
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
      delete surface.dataset["visible"];
      delete surface.dataset["interactive"];
    };

    const updateTarget = (target: Element | null) => {
      if (target?.closest("input, textarea, select, [contenteditable=true], iframe, :disabled")) {
        hide();
        return false;
      }
      const quiet = !!target?.closest(
        "header, a[href], button, summary, [role=button], [role=checkbox], [role=dialog]",
      );
      surface.toggleAttribute("data-interactive", quiet);
      if (quiet) current.clear();
      return true;
    };
    const refresh = () => {
      if (frame || !surface.dataset["visible"]) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        updateTarget(document.elementFromPoint(x, y));
      });
    };
    const move = (event: PointerEvent) => {
      if (!enabled.matches || event.pointerType !== "mouse") {
        if (surface.dataset["visible"]) hide();
        return;
      }
      x = event.clientX;
      y = event.clientY;
      if (!updateTarget(event.target instanceof Element ? event.target : null)) return;
      if (!surface.hasAttribute("data-interactive") && event.type === "pointermove") {
        current.move(x, y);
      }
      surface.style.setProperty("--pointer-x", x + "px");
      surface.style.setProperty("--pointer-y", y + "px");
      if (!surface.dataset["visible"]) {
        surface.dataset["visible"] = "true";
        document.documentElement.setAttribute("data-gold-cursor", "");
      }
    };

    const controller = new AbortController();
    const options = { capture: true, passive: true, signal: controller.signal };
    window.addEventListener("pointermove", move, options);
    window.addEventListener("pointerdown", move, options);
    window.addEventListener("scroll", refresh, options);
    window.addEventListener("resize", refresh, options);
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
      <svg ref={trail} className="pointer-current" focusable="false">
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="4.5"
          strokeOpacity="0.23"
          strokeLinecap="round"
        />
        <g fill="currentColor">
          {Array.from({ length: sparkCount }, (_, index) => (
            <circle className="pointer-spark" key={index} r="0" opacity="0" />
          ))}
        </g>
      </svg>
      <svg className="pointer-halo" viewBox="0 0 24 24" focusable="false">
        <path d="M3 3L19 13.5L11.4 14.9L14.7 21.1L11.4 22.7L8.1 16.3L3 21Z" />
      </svg>
    </div>
  );
}
