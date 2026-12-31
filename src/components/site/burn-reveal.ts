import { burnDuration } from "./reveal-feedback";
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
  // Advect a low-resolution heat field upwards. Only sample the band near the edge.
  const fire = document.createElement("canvas");
  const raster = fire.getContext("2d");
  const field = Float32Array.from({ length: 65536 }, () => Math.random());
  const noise = (x: number, y: number) => {
    const i = Math.floor(x),
      j = Math.floor(y);
    const u = x - i,
      v = y - j;
    const a = u * u * (3 - 2 * u),
      b = v * v * (3 - 2 * v);
    const row = (k: number) => field[(k + i) & 65535]! * (1 - a) + field[(k + i + 1) & 65535]! * a;
    return row(j * 256) * (1 - b) + row((j + 1) * 256) * b;
  };
  let pixels: ImageData | undefined;
  const start = performance.now();
  const draw = (now: number) => {
    const t = Math.max(0, (now - start) / burnDuration);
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
    const progress = (t - 0.042 * Math.sin(t * Math.PI * 2)) * 1.14 - 0.055;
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

    const steps = Math.ceil(w / pitch);
    for (let i = 0; i <= steps; i++) {
      const x = (i * w) / steps,
        y = contour(x);
      clip.push(x.toFixed(1) + "px " + y.toFixed(1) + "px");
      base.lineTo(x, y);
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
    stroke("#190c03e0", 22);
    if (raster) {
      const fw = Math.min(660, Math.round(w)),
        fh = Math.min(640, Math.round(h));
      if (!pixels || pixels.width !== fw || pixels.height !== fh) {
        fire.width = fw;
        fire.height = fh;
        pixels = raster.createImageData(fw, fh);
      }
      const data = pixels.data;
      data.fill(0);
      const time = (now - start) / 1000;
      for (let col = 0; col < fw; col++) {
        const x = ((col + 0.5) * w) / fw;
        const front = contour(x);
        if (front < -30 * unit || front > h + 220 * unit) continue;
        const u = x / unit;
        const first = Math.max(0, Math.floor(((front - unit * 220) * fh) / h));
        const end = Math.min(fh, Math.ceil(((front + unit * 20) * fh) / h));
        for (let j = first; j < end; j++) {
          const y = ((j + 0.5) * h) / fh,
            rise = (front - y) / unit;
          const up = y / unit + time * 188;
          const swirl = noise(u * 0.023, up * 0.018);
          const flow = u + rise * (swirl - 0.54) * 0.64;
          const texture =
            0.52 * noise(flow * 0.042, up * 0.017) +
            0.31 * noise(flow * 0.089, up * 0.039) +
            0.17 * noise(flow * 0.18, up * 0.08);
          const heat =
            (texture - 0.33) * 1.92 + swirl * 0.42 - 0.11 - Math.max(rise * 0.009, -rise * 0.043);
          const idx = (j * fw + col) * 4;
          if (heat > 0) {
            data[idx] = 255;
            data[idx + 1] = 46 + heat * 228;
            data[idx + 2] = Math.max(0, heat - 0.49) * 338;
            data[idx + 3] = Math.min(244, heat * 520);
          } else if (rise > 0) {
            data[idx] = 91;
            data[idx + 1] = 77;
            data[idx + 2] = 62;
            data[idx + 3] = Math.max(0, (texture + swirl * 0.34 - 0.47) * 200 * (1 - rise / 220));
          }
        }
      }
      raster.putImageData(pixels, 0, 0);
      ctx.drawImage(fire, 0, 0, w, h);
    }
    ctx.globalCompositeOperation = "lighter";
    ctx.shadowColor = "#ff7110";
    ctx.shadowBlur = 26 * scale * unit;
    stroke("#ff6e0d6b", 9);
    ctx.shadowColor = "#ffbe37";
    ctx.shadowBlur = 9 * scale * unit;
    stroke("#ff9e24", 4);
    stroke("#fff9d8", 1.8);
    ctx.shadowBlur = 0;
    // Embers float upwards from just behind the fire, then cool and fall away.
    for (let i = 0; i < 190; i++) {
      const x = w * ((i * 0.618034) % 1);
      const life = (t * (1.2 + (i % 7) * 0.23) + i * 0.37) % 1;
      const y = contour(x) + unit * (i % 2 ? 1 : -1) * (9 + life * (48 + (i % 91)));
      if (y < 0 || y > h) continue;
      const drift = unit * (life * life * 29 + Math.sin(t * 12 + i) * 8);
      ctx.fillStyle = `rgba(255,${150 + (i % 90)},68,${1 - life})`;
      ctx.beginPath();
      ctx.ellipse(
        x + drift,
        y,
        unit * (0.6 + (i % 3) * 0.29),
        unit * (0.7 + (i % 5) * 0.4),
        0.48,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
    frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);
  return finish;
}
