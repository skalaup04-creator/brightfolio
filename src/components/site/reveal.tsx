import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Content remains visible without JavaScript and when motion is reduced. */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"initial" | "waiting" | "visible">("initial");

  useEffect(() => {
    const node = ref.current;
    if (
      !node ||
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      node.getBoundingClientRect().top < window.innerHeight
    )
      return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setState("visible");
          observer.disconnect();
        }
      },
      { threshold: 0, rootMargin: "0px 0px -24px 0px" },
    );
    setState("waiting");
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-state={state}
      style={{ transitionDelay: `${delay}ms` }}
      className={cn("studio-reveal", className)}
    >
      {children}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  tone = "light",
  className,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <Reveal className={cn("section-heading", subtitle && "with-subtitle", className)}>
      <p
        className={cn(
          "label-tech flex items-center gap-3",
          tone === "dark" ? "text-gold" : "text-gold-deep",
        )}
      >
        <span className="h-px w-10 bg-current" aria-hidden="true" />
        {eyebrow}
      </p>
      <h2 className="section-title">{title}</h2>
      {subtitle ? (
        <p
          className={cn(
            "section-description",
            tone === "dark" ? "text-ink-muted" : "text-muted-foreground",
          )}
        >
          {subtitle}
        </p>
      ) : null}
    </Reveal>
  );
}
