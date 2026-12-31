// Trace the actual mouse path, keeping the glow local even during a fast sweep.
type Sample = { x: number; y: number; time: number };
const lifetime = 240;
const reach = 245;

export function pointerCurrent(layer: SVGSVGElement) {
  const arc = layer.querySelector("path")!;
  const glow = layer.querySelector("circle")!;
  const points: Sample[] = [];
  let frame = 0;

  function clear() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    points.length = 0;
    layer.style.opacity = "0";
    arc.removeAttribute("d");
  }

  function draw(now: number) {
    frame = 0;
    const head = points[0]!;
    const age = Math.max(0, now - head.time);
    if (age >= lifetime) return clear();
    while (points.length > 1 && now - points[points.length - 1]!.time >= lifetime) points.pop();

    const intensity = 1 - age / lifetime;
    layer.style.opacity = String(intensity);
    glow.setAttribute("cx", String(head.x));
    glow.setAttribute("cy", String(head.y));
    let path = "M " + head.x + " " + head.y;
    let remaining = reach * intensity;
    for (let i = 1; i < points.length && remaining > 0; i++) {
      const start = points[i - 1]!;
      const dx = points[i]!.x - start.x;
      const dy = points[i]!.y - start.y;
      const length = Math.hypot(dx, dy);
      if (length === 0) continue;
      const segment = Math.min(length, remaining);
      const steps = Math.ceil(segment / 9);
      for (let j = 1; j <= steps; j++) {
        const t = (j * segment) / (steps * length);
        const bend = Math.sin(i * 13 + j * 23 + now / 58) * 4.2 * Math.min(1, segment / 8);
        const x = start.x + dx * t - (dy / length) * bend;
        const y = start.y + dy * t + (dx / length) * bend;
        path += " L " + x.toFixed(1) + " " + y.toFixed(1);
      }
      remaining -= segment;
    }
    arc.setAttribute("d", path);
    frame = requestAnimationFrame(draw);
  }

  function move(x: number, y: number) {
    const time = performance.now();
    const last = points[0];
    if (last && last.x === x && last.y === y) return;
    points.unshift({ x, y, time });
    if (points.length > 42) points.pop();
    if (!frame) frame = requestAnimationFrame(draw);
  }
  return { move, clear };
}
