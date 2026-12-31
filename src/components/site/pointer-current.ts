// A bright gold current follows real movement and fades out at rest.
type Sample = { x: number; y: number; time: number };
const lifetime = 210;

export function pointerCurrent(layer: SVGSVGElement) {
  const line = layer.querySelector("path")!;
  const points: Sample[] = [];
  let frame = 0;

  function clear() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    points.length = 0;
    layer.style.opacity = "0";
    line.removeAttribute("d");
  }

  function draw(now: number) {
    frame = 0;
    const head = points[0]!;
    const age = Math.max(0, now - head.time);
    if (age >= lifetime) return clear();
    while (points.length > 1 && now - points[points.length - 1]!.time >= lifetime) points.pop();

    layer.setAttribute("viewBox", `${head.x - 90} ${head.y - 90} 180 180`);
    layer.style.opacity = String(0.96 * (1 - age / lifetime));
    let d = `M ${head.x} ${head.y}`;
    // Round each turn without inventing any displacement around the pointer.
    if (points.length > 1) {
      const first = points[1]!;
      d += ` L ${first.x.toFixed(1)} ${first.y.toFixed(1)}`;
      for (let i = 2; i < points.length; i++) {
        const a = points[i - 1]!;
        const b = points[i]!;
        d += ` Q ${a.x} ${a.y} ${(a.x + b.x) / 2} ${(a.y + b.y) / 2}`;
        if (Math.hypot(b.x - head.x, b.y - head.y) > 100) break;
      }
    }
    line.setAttribute("d", d);
    frame = requestAnimationFrame(draw);
  }

  function move(x: number, y: number) {
    const last = points[0];
    if (last && last.x === x && last.y === y) return;
    points.unshift({ x, y, time: performance.now() });
    if (points.length > 20) points.pop();
    if (!frame) frame = requestAnimationFrame(draw);
  }

  return { move, clear };
}
