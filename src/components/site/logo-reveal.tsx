import { useEffect, useRef, useState, type CSSProperties } from "react";
import { X } from "lucide-react";
import { logo, logoReveal } from "@/lib/site-content";
import { siteConfig } from "@/lib/site-config";
import { LogoSparks } from "./logo-sparks";

type RevealProps = {
  origin: { x: number; y: number };
  onDismiss: () => void;
};

export function LogoReveal({ origin, onDismiss }: RevealProps) {
  const modal = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "fallback">("loading");
  const closing = useRef(false);

  useEffect(() => {
    const dialog = modal.current!;
    if (!dialog.open) dialog.showModal();
  }, []);

  const dismiss = () => {
    const dialog = modal.current!;
    if (closing.current) return;
    closing.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !dialog.animate) {
      dialog.close();
      return;
    }
    const exit = dialog.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 220,
      easing: "ease-in",
      fill: "forwards",
    });
    exit.finished.then(
      () => dialog.close(),
      () => dialog.close(),
    );
  };

  return (
    <dialog
      ref={modal}
      className="logo-reveal"
      role="dialog"
      aria-label={`${siteConfig.companyName} logo`}
      style={{ "--reveal-x": origin.x + "px", "--reveal-y": origin.y + "px" } as CSSProperties}
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
      onClose={onDismiss}
      onClick={(event) => {
        if (event.target === event.currentTarget) dismiss();
      }}
    >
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
      <button type="button" aria-label="Close logo" className="reveal-close" onClick={dismiss}>
        <X size={20} aria-hidden="true" />
      </button>
    </dialog>
  );
}
