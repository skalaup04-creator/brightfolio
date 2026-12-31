import { useEffect, useLayoutEffect, useState, useRef } from "react";
import { X } from "lucide-react";
import { logo, logoReveal } from "@/lib/site-content";
import { siteConfig } from "@/lib/site-config";
import { burnReveal } from "./burn-reveal";
import { LogoSparks } from "./logo-sparks";

type RevealProps = {
  onDismiss: () => void;
};

export function LogoReveal({ onDismiss }: RevealProps) {
  const [state, setState] = useState<"loading" | "ready" | "fallback">("loading");

  const scene = useRef<HTMLDivElement>(null);
  const edge = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    return state === "ready" ? burnReveal(scene.current!, edge.current!) : undefined;
  }, [state]);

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
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onDismiss();
    };
    window.addEventListener("keydown", escape);
    return () => {
      blocked.forEach((node) => {
        node.inert = false;
      });
      window.removeEventListener("keydown", escape);
    };
  }, [onDismiss]);

  return (
    <div
      className="logo-reveal"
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
              <LogoSparks />
            </>
          )}
        </div>
      </div>
      <canvas ref={edge} aria-hidden="true" className="reveal-fire" />
      <button type="button" aria-label="Close logo" className="reveal-close" onClick={onDismiss}>
        <X size={20} aria-hidden="true" />
      </button>
    </div>
  );
}
