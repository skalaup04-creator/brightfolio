import { useEffect, useRef } from "react";

/** The native cursor remains in charge of pointing, selection and clicks. */
export function PointerHalo() {
  const halo = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = halo.current!;
    const ripple = node.querySelector("span")!;
    const enabled = window.matchMedia(
      "(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const hide = () => {
      delete node.dataset["visible"];
      ripple.getAnimations().forEach((animation) => animation.cancel());
    };
    const move = (event: PointerEvent) => {
      if (!enabled.matches || event.pointerType !== "mouse") {
        if (node.dataset["visible"]) hide();
        return;
      }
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
    const controller = new AbortController();
    const options = { capture: true, passive: true, signal: controller.signal };
    window.addEventListener("pointermove", move, options);
    window.addEventListener("pointerdown", press, options);
    document.documentElement.addEventListener("pointerleave", hide, { signal: controller.signal });
    window.addEventListener("blur", hide, options);
    window.addEventListener("keydown", hide, options);
    document.addEventListener("visibilitychange", hide, options);
    enabled.addEventListener("change", hide, options);
    return () => controller.abort();
  }, []);

  return (
    <div ref={halo} className="pointer-halo" aria-hidden="true">
      <span />
    </div>
  );
}
