// All effects are synthesized locally. Only a user gesture can create the audio graph.
const preference = "skalaup.reveal.muted";
export const burnDuration = 2600;

function soundGraph(ctx: AudioContext) {
  const master = ctx.createGain();
  master.gain.value = 0.48;
  master.connect(ctx.destination);
  function channel(source: AudioNode) {
    const gain = ctx.createGain();
    gain.gain.value = 0;
    source.connect(gain).connect(master);
    return gain.gain;
  }
  function texture(crackle: boolean, frequency: number) {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let pulse = 0;
    for (let i = 0; i < data.length; i++) {
      if (crackle) pulse = Math.random() < 48 / ctx.sampleRate ? Math.random() : pulse * 0.989;
      data[i] = (Math.random() * 2 - 1) * (crackle ? pulse : 1);
    }
    const source = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter();
    source.buffer = buffer;
    source.loop = true;
    filter.type = crackle ? "bandpass" : "lowpass";
    filter.frequency.value = frequency;
    source.connect(filter);
    source.start();
    return { level: channel(filter), filter };
  }
  const wind = texture(false, 540),
    pops = texture(true, 1560),
    spark = texture(true, 3200);
  const buzz = ctx.createOscillator();
  buzz.type = "triangle";
  buzz.frequency.value = 94;
  const hum = channel(buzz);
  buzz.start();
  function thump(start: number, scale: number) {
    const osc = ctx.createOscillator(),
      volume = channel(osc);
    osc.frequency.setValueAtTime(146, start);
    osc.frequency.exponentialRampToValueAtTime(48, start + 0.31);
    volume.setValueAtTime(0, start);
    volume.linearRampToValueAtTime(scale, start + 0.02);
    volume.exponentialRampToValueAtTime(0.0001, start + 0.51);
    osc.start(start);
    osc.stop(start + 0.55);
  }
  function envelope(param: AudioParam, peak: number, span: number) {
    const t = ctx.currentTime;
    param.setValueAtTime(0, t);
    param.linearRampToValueAtTime(peak, t + span * 0.19);
    param.linearRampToValueAtTime(peak * 0.72, t + span * 0.67);
    param.exponentialRampToValueAtTime(0.0001, t + span);
    param.setValueAtTime(0, t + span + 0.01);
  }
  const glide = (param: AudioParam, value: number, seconds: number) => {
    param.cancelScheduledValues(ctx.currentTime);
    param.setTargetAtTime(value, ctx.currentTime, seconds);
  };
  return {
    ignite() {
      thump(ctx.currentTime, 0.18);
    },
    fire(duration: number) {
      const span = duration / 1000;
      wind.filter.frequency.setValueAtTime(180, ctx.currentTime);
      wind.filter.frequency.exponentialRampToValueAtTime(860, ctx.currentTime + span * 0.44);
      wind.filter.frequency.exponentialRampToValueAtTime(230, ctx.currentTime + span);
      envelope(wind.level, 0.66, span);
      envelope(pops.level, 0.52, span);
      thump(ctx.currentTime + span * 0.87, 0.24);
    },
    energy(strength: number) {
      const on = strength >= 0;
      glide(hum, on ? 0.022 + 0.054 * strength : 0, on ? 0.026 : 0.058);
      glide(spark.level, on ? 0.09 + 0.69 * strength : 0, on ? 0.018 : 0.045);
      glide(buzz.frequency, 94 + Math.max(0, strength) * 100, 0.045);
      glide(spark.filter.frequency, 2200 + Math.max(0, strength) * 1800, 0.048);
    },
    close() {
      glide(master.gain, 0, 0.012);
      setTimeout(() => {
        void ctx.close().catch(() => {});
      }, 90);
    },
  };
}

export function createRevealFeedback() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let muted = false;
  try {
    muted = localStorage.getItem(preference) === "1";
  } catch {
    /* Private browsing */
  }
  let audio: ReturnType<typeof soundGraph> | undefined;
  let settle = 0,
    fade = 0,
    impact = 0,
    lastTap = -Infinity;
  function enable() {
    if (muted || !window.AudioContext || audio) return;
    let ctx: AudioContext | undefined;
    try {
      ctx = new AudioContext();
      void ctx.resume().catch(() => {});
      audio = soundGraph(ctx);
    } catch {
      void ctx?.close().catch(() => {});
    }
  }
  function pulse(ms: number) {
    if (
      reduced.matches ||
      document.hidden ||
      !navigator.vibrate ||
      performance.now() - lastTap < 350
    )
      return;
    lastTap = performance.now();
    navigator.vibrate(ms);
  }
  function leave() {
    window.clearTimeout(settle);
    window.clearTimeout(fade);
    audio?.energy(-1);
  }
  function stop() {
    leave();
    window.clearTimeout(impact);
    audio?.close();
    audio = undefined;
  }
  enable();
  audio?.ignite();
  const touch = window.matchMedia("(pointer: coarse)").matches;
  if (touch) pulse(18);
  return {
    get muted() {
      return muted;
    },
    toggle() {
      muted = !muted;
      try {
        localStorage.setItem(preference, muted ? "1" : "0");
      } catch {
        /* Session only */
      }
      if (muted) stop();
      else {
        enable();
        audio?.ignite();
      }
      return muted;
    },
    fire() {
      if (reduced.matches || document.hidden) return;
      audio?.fire(burnDuration);
      if (touch) impact = window.setTimeout(() => pulse(24), burnDuration * 0.87);
    },
    move(speed: number, contact: boolean) {
      if (document.hidden || reduced.matches) return;
      if (contact) pulse(12);
      window.clearTimeout(settle);
      window.clearTimeout(fade);
      audio?.energy(speed);
      settle = window.setTimeout(() => audio?.energy(0), 115);
      if (contact) fade = window.setTimeout(leave, 600);
    },
    leave,
    stop,
    enable,
  };
}
export type RevealFeedback = ReturnType<typeof createRevealFeedback>;
