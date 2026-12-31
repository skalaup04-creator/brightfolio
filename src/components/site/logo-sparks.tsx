import { useEffect, useRef } from "react";

// Tie arcs to the edges of the uploaded artwork in its original pixel coordinates.
const contacts = [
  [303, 366],
  [302, 453],
  [381, 290],
  [451, 292],
  [546, 216],
  [521, 451],
  [605, 346],
  [685, 296],
  [762, 374],
  [830, 320],
  [885, 291],
  [944, 369],
  [964, 299],
  [1043, 269],
  [1064, 405],
  [1138, 349],
] as const;

export function LogoSparks() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const layer = canvas.current!;
    const art = layer.parentElement!;
    const trigger = art.closest(".studio-nav")?.querySelector<HTMLButtonElement>(".logo-trigger");
    const ctx = layer.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!ctx) return;
    let frame = 0,
      last = 0,
      until = 0;
    let pointer: { x: number; y: number } | null = null;
    let hovering = false;

    // Interpolated bends keep the fine electrical filaments moving between mouse events.
    function arc(x: number, y: number, endX: number, endY: number, t: number) {
      if (!ctx) return;
      const dx = endX - x,
        dy = endY - y,
        length = Math.max(1, Math.hypot(dx, dy));
      const steps = Math.max(6, Math.ceil(length / 7));
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let i = 1; i <= steps; i++) {
        const u = i / steps;
        const bend =
          Math.sin(u * Math.PI) *
          Math.min(1, length / 65) *
          (7 * Math.sin(12 * u + t * 6) +
            3.7 * Math.sin(41 * u - t * 12) +
            2.6 * Math.cos(97 * u + t * 17));
        ctx.lineTo(x + dx * u - (dy / length) * bend, y + dy * u + (dx / length) * bend);
      }
      ctx.lineJoin = "round";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#feb34045";
      ctx.stroke();
      ctx.lineWidth = 1.35;
      ctx.strokeStyle = "#fff3c4";
      ctx.stroke();
    }
    const paint = (now: number) => {
      frame = 0;
      if (now - last < 1000 / 36) {
        frame = requestAnimationFrame(paint);
        return;
      }
      last = now;
      ctx.clearRect(0, 0, layer.width, layer.height);
      if (!hovering && now >= until) {
        pointer = null;
        return;
      }
      const t = now / 1000;
      ctx.globalAlpha = hovering ? 1 : Math.min(1, (until - now) / 350);
      const point = pointer;
      const x = point?.x ?? 546,
        y = point?.y ?? 216;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, 90);
      glow.addColorStop(0, "#fff3b6a8");
      glow.addColorStop(0.16, "#feb74750");
      glow.addColorStop(1, "#feac2500");
      ctx.fillStyle = glow;
      ctx.fillRect(x - 90, y - 90, 180, 180);

      if (point) {
        const distance = ([a, b]: readonly [number, number]) => Math.hypot(a - x, b - y);
        const [a, b] = contacts.reduce((best, next) =>
          distance(next) < distance(best) ? next : best,
        );
        arc(x, y, a, b, t);
      }
      // Follow the lightning and glints already photographed in the gold graphic.
      arc(381, 290, 450 + 18 * Math.sin(2 * t), 263 + 13 * Math.cos(3 * t), t + 1);
      arc(1135, 340, 1180 + 19 * Math.cos(3 * t), 291 + 20 * Math.sin(2 * t), t + 3);
      for (let i = 0; i < 30; i++) {
        const life = (t * (0.6 + (i % 5) * 0.11) + i * 0.618) % 1;
        const angle = i * 2.4 + Math.floor(t * (0.6 + (i % 5) * 0.11) + i * 0.618) * 0.73;
        const r = (1 - (1 - life) ** 2) * (33 + (i % 8) * 9);
        const px = x + Math.cos(angle) * r,
          py = y + Math.sin(angle) * r + 32 * life * life;
        ctx.fillStyle = `rgba(255,218,132,${(1 - life) * 0.95})`;
        ctx.beginPath();
        ctx.arc(px, py, 0.8 + (i % 4) * 0.35, 0, 2 * Math.PI);
        ctx.fill();
      }
      frame = requestAnimationFrame(paint);
    };
    const wake = (ms: number) => {
      if (reduced.matches || document.hidden) return;
      until = performance.now() + ms;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const leave = () => {
      hovering = false;
      wake(350);
    };
    const move = (event: PointerEvent) => {
      if (reduced.matches) return;
      const box = layer.getBoundingClientRect();
      const x = ((event.clientX - box.left) * layer.width) / box.width;
      const y = ((event.clientY - box.top) * layer.height) / box.height;
      if (x < 245 || x > 1210 || y < 160 || y > 525) {
        if (hovering) leave();
        return;
      }
      pointer = { x, y };
      hovering = event.pointerType === "mouse";
      wake(1250);
    };
    const stop = () => {
      hovering = false;
      pointer = null;
      cancelAnimationFrame(frame);
      frame = 0;
      ctx.clearRect(0, 0, layer.width, layer.height);
    };
    const controller = new AbortController();
    const options = { passive: true, signal: controller.signal };
    const overHeader = () => {
      pointer = null;
      hovering = true;
      wake(1250);
    };
    trigger?.addEventListener(
      "pointerenter",
      (event) => {
        if (event.pointerType === "mouse") overHeader();
      },
      options,
    );
    trigger?.addEventListener(
      "pointerleave",
      () => {
        if (hovering) leave();
      },
      options,
    );
    if (trigger?.matches(":hover") && window.matchMedia("(any-hover: hover)").matches) overHeader();
    art.addEventListener("pointermove", move, options);
    art.addEventListener("pointerdown", move, options);
    art.addEventListener(
      "pointerleave",
      () => {
        if (hovering) leave();
      },
      options,
    );
    reduced.addEventListener("change", stop, options);
    window.addEventListener("blur", stop, options);
    document.addEventListener("visibilitychange", stop, options);
    wake(2100);
    return () => {
      controller.abort();
      stop();
    };
  }, []);
  return (
    <canvas ref={canvas} width={1468} height={704} className="reveal-sparks" aria-hidden="true" />
  );
}
