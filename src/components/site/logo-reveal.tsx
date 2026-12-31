import { useEffect, useLayoutEffect, useState, useRef } from "react";
import { Volume2, VolumeX, X } from "lucide-react";
import { logo, logoReveal } from "@/lib/site-content";
import { siteConfig } from "@/lib/site-config";
import { burnReveal } from "./burn-reveal";
import type { RevealFeedback } from "./reveal-feedback";
import { LogoSparks } from "./logo-sparks";
import { RevealGreeting } from "./reveal-greeting";

type RevealProps = {
  feedback: RevealFeedback;
  onDismiss: () => void;
};

export function LogoReveal({ feedback, onDismiss }: RevealProps) {
  const [muted, setMuted] = useState(feedback.muted);
  const [state, setState] = useState<"loading" | "ready" | "fallback">("loading");

  const scene = useRef<HTMLDivElement>(null);
  const edge = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (state !== "ready") return undefined;
    feedback.fire();
    return burnReveal(scene.current!, edge.current!);
  }, [state, feedback]);
  useEffect(() => {
    const visibility = () => {
      if (document.hidden) feedback.stop();
      else feedback.enable();
    };
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("pagehide", feedback.stop);
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pagehide", feedback.stop);
      feedback.stop();
    };
  }, [feedback]);

  // Reserve space only for a pre-existing scrollbar so the fixed navigation never shifts.
  useLayoutEffect(() => {
    const root = document.documentElement;
    const { overflow, scrollbarGutter } = root.style;
    if (window.innerWidth > root.clientWidth) root.style.scrollbarGutter = "stable";
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = overflow;
      root.style.scrollbarGutter = scrollbarGutter;
    };
  }, []);

  // Leave header navigation available while the artwork covers the page below it.
  useEffect(() => {
    const behind = document.querySelectorAll<HTMLElement>(
      "#main-content, footer, .floating-chat, .skip-link",
    );
    const blocked = Array.from(behind).filter((node) => !node.inert);
    blocked.forEach((node) => {
      node.inert = true;
    });
    const controller = new AbortController();
    const options = { signal: controller.signal, passive: true };
    const keys = ["Escape", "ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End"];
    window.addEventListener(
      "keydown",
      (e) => {
        if (!e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.altKey && keys.includes(e.key)) {
          e.preventDefault();
          onDismiss();
        }
      },
      { signal: controller.signal },
    );
    window.addEventListener(
      "wheel",
      (e) => {
        if (!e.ctrlKey && !e.metaKey && Math.abs(e.deltaY) > Math.abs(e.deltaX)) onDismiss();
      },
      options,
    );
    // Ignore pinch zoom and short taps on the interactive artwork.
    let start: Touch | undefined;
    window.addEventListener(
      "touchstart",
      (e) => {
        start = e.touches.length === 1 ? e.touches[0] : undefined;
      },
      options,
    );
    window.addEventListener(
      "touchmove",
      (e) => {
        const point = e.touches[0];
        if (!start || !point || e.touches.length !== 1) return;
        const dy = Math.abs(point.clientY - start.clientY);
        if (dy > 24 && dy > Math.abs(point.clientX - start.clientX)) {
          start = undefined;
          onDismiss();
        }
      },
      options,
    );
    window.addEventListener("scroll", onDismiss, options);
    return () => {
      blocked.forEach((node) => {
        node.inert = false;
      });
      controller.abort();
    };
  }, [onDismiss]);

  return (
    <div
      className="logo-reveal"
      onPointerDown={feedback.enable}
      role="dialog"
      aria-label={`${siteConfig.companyName} logo`}
      onClick={(event) => {
        if (event.target === event.currentTarget || event.target === scene.current) onDismiss();
      }}
    >
      <div ref={scene} className="reveal-scene" data-status={state}>
        <div className="reveal-art" data-status={state}>
          <img
            src={state === "fallback" ? logo : logoReveal}
            alt={`${siteConfig.companyName} — Web & Design Services`}
            width={1468}
            height={704}
            draggable={false}
            onLoad={() => setState((current) => (current === "loading" ? "ready" : current))}
            onError={() => setState("fallback")}
          />
          {state === "ready" && (
            <>
              <svg
                aria-hidden="true"
                viewBox="0 0 1468 704"
                className="reveal-trace"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
              >
                <path
                  pathLength="1"
                  d="M302 455 V365 H381 V291 H454 L493 248 L477 229 L547 215 L538 286 L519 270 L466 324 H414 V399 H335 V455 H302"
                />
                <path pathLength="1" d="M270 508 H1195" />
              </svg>
              <LogoSparks feedback={feedback} />
            </>
          )}
        </div>
        <RevealGreeting />
      </div>
      <canvas ref={edge} aria-hidden="true" className="reveal-fire" />
      <button
        type="button"
        className="reveal-close reveal-sound"
        aria-label={muted ? "Enable sound" : "Mute sound"}
        title={muted ? "Enable sound" : "Mute sound"}
        onClick={() => setMuted(feedback.toggle())}
      >
        {muted ? (
          <VolumeX size={19} aria-hidden="true" />
        ) : (
          <Volume2 size={19} aria-hidden="true" />
        )}
      </button>
      <button type="button" aria-label="Close logo" className="reveal-close" onClick={onDismiss}>
        <X size={20} aria-hidden="true" />
      </button>
    </div>
  );
}
