// One moving contour clips the picture and paints the luminous edge in the same frame.
export function burnReveal(scene: HTMLElement, canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  const finish = () => {
    cancelAnimationFrame(frame);
    reduced.removeEventListener("change", finish);
    scene.style.clipPath = "none";
    canvas.width = canvas.height = 0;
  };
  if (!ctx || reduced.matches) {
    finish();
    return;
  }
  reduced.addEventListener("change", finish);
  const start = performance.now();
  const draw = (now: number) => {
    const t = Math.max(0, (now - start) / 1650);
    if (t >= 1) {
      finish();
      return;
    }
    const w = scene.clientWidth,
      h = scene.clientHeight;
    if (!w || !h) {
      finish();
      return;
    }
    const scale = Math.min(window.devicePixelRatio, 1.5, 1800 / w, 1200 / h);
    if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) {
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
    }
    ctx.clearRect(0, 0, w, h);
    const unit = Math.max(0.55, Math.min(w, h) / 690);
    const pitch = Math.max(2, w / 450);
    // Distance from the bottom left moves through the centre to the upper right.
    const progress = (t - 0.11 * Math.sin(t * Math.PI * 2)) * 1.18 - 0.09;
    const contour = (x: number) => {
      const u = x / unit;
      const wave =
        Math.sin(u * 0.014 + t * 8) * 17 +
        Math.sin(u * 0.041 - t * 17) * 8 +
        Math.sin(u * 0.105 + t * 21) * 4 +
        Math.cos(u * 0.31 - t * 40) * 2.4 +
        Math.sin(u * 0.84 + t * 33) * 1.7;
      return h * (1 + x / w - 2 * progress) + unit * wave;
    };
    const base = new Path2D();
    const clip = ["0px " + h + "px"];
    const hot = new Path2D();
    const flame = new Path2D();
    const steps = Math.ceil(w / pitch);
    for (let i = 0; i <= steps; i++) {
      const x = (i * w) / steps,
        y = contour(x),
        u = x / unit;
      clip.push(x.toFixed(1) + "px " + y.toFixed(1) + "px");
      base.lineTo(x, y);
      const tongues = Math.max(
        0,
        Math.sin(0.087 * u + 18 * t) +
          0.56 * Math.sin(0.25 * u - 36 * t) +
          0.28 * Math.cos(0.43 * u + 40 * t),
      );
      const length = unit * (5 + 17 * tongues ** 2 + 6 * Math.cos(u * 0.046 + t * 9));
      flame.lineTo(x + Math.sin(u * 0.062 + 23 * t) * length * 0.27, y - length);
      hot.lineTo(x, y - 2 * unit - length * 0.29);
    }
    clip.push(w + "px " + h + "px");
    scene.style.clipPath = "polygon(" + clip.join(",") + ")";
    // The dark char line, amber wash and bright core share an irregular silhouette.
    ctx.lineJoin = "round";
    const stroke = (color: string, width: number) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width * unit;
      ctx.stroke(base);
    };
    stroke("#230e04b5", 18);
    ctx.globalCompositeOperation = "lighter";
    for (const [path, color] of [
      [flame, "#ff560c9c"],
      [hot, "#ffa522e6"],
    ] as const) {
      path.lineTo(w, contour(w) + 3 * unit);
      for (let i = steps; i >= 0; i--) {
        const x = (i * w) / steps;
        path.lineTo(x, contour(x) + 3 * unit);
      }
      ctx.fillStyle = color;
      ctx.fill(path);
    }
    ctx.shadowColor = "#ff7110";
    ctx.shadowBlur = 26 * scale * unit;
    stroke("#ff6e0d95", 12);
    ctx.shadowColor = "#ffbe37";
    ctx.shadowBlur = 9 * scale * unit;
    stroke("#ffb929", 5.5);
    stroke("#ffffdf", 2.4);
    ctx.shadowBlur = 0;
    // Embers float upwards from just behind the fire, then cool and fall away.
    for (let i = 0; i < 190; i++) {
      const x = w * ((i * 0.618034) % 1);
      const life = (t * (1.2 + (i % 7) * 0.23) + i * 0.37) % 1;
      const y = contour(x) + unit * (i % 2 ? 1 : -1) * (9 + life * (48 + (i % 91)));
      if (y < 0 || y > h) continue;
      const drift = unit * (life * life * 19 + Math.sin(t * 12 + i) * 6);
      ctx.fillStyle = `rgba(255,${150 + (i % 90)},68,${1 - life})`;
      ctx.fillRect(x + drift, y, unit * (1 + (i % 3) * 0.55), unit * (1 + (i % 6) * 0.58));
    }
    ctx.globalCompositeOperation = "source-over";
    frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);
  return finish;
}
