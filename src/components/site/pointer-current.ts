// A gold comet trail follows actual mouse movement, with bounded glowing particles.
type Sample = { x: number; y: number; time: number };
type Spark = Sample & { radius: number; spreadX: number; spreadY: number; brightness: number };
const lifetime = 270;
export const sparkCount = 56;

export function pointerCurrent(layer: SVGSVGElement) {
  const line = layer.querySelector("path")!;
  const stars = Array.from(layer.querySelectorAll<SVGCircleElement>(".pointer-spark"));
  const points: Sample[] = [];
  const sparks: Spark[] = [];
  let serial = 0;
  let frame = 0;

  function clear() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    points.length = 0;
    sparks.length = 0;
    for (const star of stars) star.setAttribute("opacity", "0");
    layer.style.opacity = "0";
    line.removeAttribute("d");
  }

  function draw(now: number) {
    frame = 0;
    const head = points[0]!;
    const age = Math.max(0, now - head.time);
    if (age >= lifetime) return clear();
    while (points.length > 1 && now - points[points.length - 1]!.time >= lifetime) points.pop();

    layer.setAttribute("viewBox", `${head.x - 130} ${head.y - 130} 260 260`);
    layer.style.opacity = String(0.96 * Math.pow(1 - age / lifetime, 1.12));
    let d = `M ${head.x} ${head.y}`;
    // Round each turn without inventing any displacement around the pointer.
    if (points.length > 1) {
      const first = points[1]!;
      d += ` L ${first.x.toFixed(1)} ${first.y.toFixed(1)}`;
      for (let i = 2; i < points.length; i++) {
        const a = points[i - 1]!;
        const b = points[i]!;
        d += ` Q ${a.x} ${a.y} ${(a.x + b.x) / 2} ${(a.y + b.y) / 2}`;
        if (Math.hypot(b.x - head.x, b.y - head.y) > 130) break;
      }
    }
    line.setAttribute("d", d);
    while (sparks.length && now - sparks[sparks.length - 1]!.time >= lifetime) sparks.pop();
    for (let i = 0; i < stars.length; i++) {
      const star = stars[i]!;
      const spark = sparks[i];
      if (!spark) {
        star.setAttribute("opacity", "0");
        continue;
      }
      const fade = Math.max(0, 1 - (now - spark.time) / lifetime);
      const drift = 1 + (1 - fade) * 0.55;
      star.setAttribute("cx", (spark.x + spark.spreadX * drift).toFixed(2));
      star.setAttribute("cy", (spark.y + spark.spreadY * drift).toFixed(2));
      star.setAttribute("r", (spark.radius * (0.58 + fade * 0.42)).toFixed(2));
      star.setAttribute("opacity", (spark.brightness * fade).toFixed(3));
    }
    frame = requestAnimationFrame(draw);
  }

  function move(x: number, y: number) {
    const last = points[0];
    if (last && last.x === x && last.y === y) return;
    const time = performance.now();
    if (last) {
      const dx = x - last.x,
        dy = y - last.y;
      const distance = Math.hypot(dx, dy);
      const steps = Math.min(22, Math.max(1, Math.floor(distance / 5)));
      const length = Math.min(distance, 125);
      for (let i = steps; i > 0; i--) {
        const f = ((i / steps) * length) / distance;
        const n = ++serial;
        // Interpolated points stay anchored to the travelled path; small,
        // stable side offsets give the sparkling comet its natural texture.
        const spread = Math.sin(n * 2.399963) * (2 + (n % 5) * 1.75);
        sparks.unshift({
          x: x - dx * f,
          y: y - dy * f,
          time,
          radius: n % 6 === 0 ? 2.3 : 0.75 + (n % 4) * 0.38,
          spreadX: (-dy / distance) * spread,
          spreadY: (dx / distance) * spread,
          brightness: 0.72 + (n % 5) * 0.055,
        });
      }
      sparks.length = Math.min(sparks.length, sparkCount);
    }
    points.unshift({ x, y, time });
    if (points.length > 20) points.pop();
    if (!frame) frame = requestAnimationFrame(draw);
  }

  return { move, clear };
}
