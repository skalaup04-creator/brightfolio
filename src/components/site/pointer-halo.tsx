import { useEffect, useRef } from "react";

import { pointerCurrent } from "./pointer-current";

/** The native cursor remains in charge of pointing, selection and clicks. */
export function PointerHalo() {
  const halo = useRef<HTMLDivElement>(null);
  const trail = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const current = pointerCurrent(trail.current!);
    const node = halo.current!;
    const ripple = node.querySelector("span")!;
    const enabled = window.matchMedia(
      "(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const hide = () => {
      current.clear();
      delete node.dataset["visible"];
      ripple.getAnimations?.().forEach((animation) => animation.cancel());
    };
    const move = (event: PointerEvent) => {
      if (!enabled.matches || event.pointerType !== "mouse") {
        if (node.dataset["visible"]) hide();
        return;
      }
      if (event.type === "pointermove") current.move(event.clientX, event.clientY);
      const control =
        event.target instanceof Element &&
        event.target.closest("a[href], button, select, summary, [role=button]");
      node.toggleAttribute("data-interactive", Boolean(control));
      node.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      if (!node.dataset["visible"]) node.dataset["visible"] = "true";
    };
    const press = (event: PointerEvent) => {
      move(event);
      if (!node.dataset["visible"] || event.button !== 0) return;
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
    document.documentElement.addEventListener("pointerleave", hide, { signal: controller.signal });
    window.addEventListener("blur", hide, options);
    window.addEventListener("keydown", hide, options);
    document.addEventListener("visibilitychange", hide, options);
    enabled.addEventListener("change", hide, options);
    return () => {
      controller.abort();
      current.clear();
    };
  }, []);

  return (
    <>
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
      </svg>
      <div ref={halo} className="pointer-halo" aria-hidden="true">
        <span />
      </div>
    </>
  );
}
