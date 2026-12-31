import { useEffect, useRef } from "react";
import { Logo } from "./brand";

/** A repeating current travels from the pointer to the nearest end of the mark. */
export function HeaderLogo() {
  const mark = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const root = mark.current!;
    const path = root.querySelector("path")!;
    const img = root.querySelector("img")!;
    const light = root.querySelector<HTMLElement>(".logo-light")!;
    const media = window.matchMedia(
      "(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    let near = false;
    let frame = 0;
    let x = 0,
      y = 0;
    const clear = () => {
      near = false;
      cancelAnimationFrame(frame);
      frame = 0;
      delete root.dataset["charged"];
    };
    const paint = () => {
      frame = 0;
      const box = root.getBoundingClientRect();
      const px = x - box.left,
        py = y - box.top;
      const distance = Math.hypot(
        Math.max(-px, px - box.width, 0),
        Math.max(-py, py - box.height, 0),
      );
      if (distance > 64) {
        clear();
        return;
      }
      if (!near) {
        near = true;
        root.dataset["charged"] = px > box.width / 2 ? "right" : "left";
        light.style.maskImage = `url("${img.currentSrc || img.src}")`;
      }
      const right = root.dataset["charged"] === "right";
      const dx = (right ? 0.92 : 0.23) * box.width - px;
      const dy = (right ? 0.46 : 0.26) * box.height - py;
      const length = Math.max(1, Math.hypot(dx, dy));
      const point = (t: number, bend: number) =>
        `${px + dx * t - (dy / length) * bend} ${py + dy * t + (dx / length) * bend}`;
      path.setAttribute(
        "d",
        `M ${px} ${py} L ${point(0.28, -1)} ${point(0.43, 3.4)} ${point(0.55, -3)} ${point(0.73, 1)} ${point(1, 0)}`,
      );
    };
    const move = (event: PointerEvent) => {
      if (
        event.pointerType !== "mouse" ||
        !media.matches ||
        document.querySelector('[role="dialog"]:not(.logo-reveal)')
      ) {
        if (near || frame) clear();
        return;
      }
      x = event.clientX;
      y = event.clientY;
      if (!near && y > 180) return;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const controller = new AbortController();
    const opts = { passive: true, signal: controller.signal };
    window.addEventListener("pointermove", move, opts);
    document.documentElement.addEventListener("pointerleave", clear, opts);
    window.addEventListener("blur", clear, opts);
    window.addEventListener("resize", clear, opts);
    media.addEventListener("change", clear, opts);
    return () => {
      controller.abort();
      clear();
    };
  }, []);
  return (
    <span className="header-mark" ref={mark}>
      <Logo />
      <span aria-hidden="true" className="logo-light" />
      <svg
        aria-hidden="true"
        className="logo-current"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.45"
      >
        <path pathLength="1" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
    </span>
  );
}
