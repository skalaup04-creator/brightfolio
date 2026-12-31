import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { navLinks } from "@/lib/site-content";
import { buildWhatsAppUrl, siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { HeaderLogo } from "./header-logo";
import { createRevealFeedback, type RevealFeedback } from "./reveal-feedback";
import { LogoReveal } from "./logo-reveal";

function ThemeToggle() {
  const [light, setLight] = useState(false);
  useEffect(() => {
    setLight(document.documentElement.dataset["theme"] === "light");
  }, []);

  const label = light ? "Switch to dark mode" : "Switch to light mode";
  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={label}
      title={label}
      onClick={() => {
        const next = light ? "dark" : "light";
        document.documentElement.dataset["theme"] = next;
        setLight(!light);
        try {
          localStorage.setItem("skalaup-theme", next);
        } catch {
          // Keep the switch working even when this browser blocks storage.
        }
      }}
    >
      <Sun aria-hidden="true" size={19} strokeWidth={1.7} />
      <Moon aria-hidden="true" size={19} strokeWidth={1.7} />
    </button>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const logoButton = useRef<HTMLButtonElement>(null);
  const [artwork, setArtwork] = useState<RevealFeedback | null>(null);
  const hideArtwork = useCallback(() => {
    setArtwork(null);
    logoButton.current?.focus({ preventScroll: true });
  }, []);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("#home");

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 0);
      let current = "#home";
      for (const link of navLinks) {
        const section = document.getElementById(link.href.slice(1));
        if (section && section.getBoundingClientRect().top <= 140) current = link.href;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        document.getElementById("menu-toggle")?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <header
      data-scrolled={scrolled || undefined}
      onClickCapture={(event) => {
        if (
          artwork &&
          event.target instanceof Element &&
          event.target.closest('a[href^="#"], #menu-toggle')
        )
          setArtwork(null);
      }}
      onBlur={(event) => {
        if (
          open &&
          event.relatedTarget instanceof Node &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          setOpen(false);
      }}
      className={cn(
        "studio-header",
        artwork && "showing-artwork",
        (scrolled || open) && "studio-header-scrolled",
      )}
    >
      <div className="container-site studio-nav">
        {scrolled && !artwork ? (
          <a
            className="logo-trigger"
            href="#home"
            aria-label={`${siteConfig.companyName} home`}
            onClick={() => setOpen(false)}
          >
            <HeaderLogo />
          </a>
        ) : (
          <button
            ref={logoButton}
            className="logo-trigger"
            type="button"
            aria-haspopup="dialog"
            aria-expanded={!!artwork}
            aria-label={`${artwork ? "Close" : "View"} ${siteConfig.companyName} logo artwork`}
            onClick={() => {
              setOpen(false);
              setArtwork(artwork ? null : createRevealFeedback());
            }}
          >
            <HeaderLogo />
          </button>
        )}
        {artwork && <LogoReveal feedback={artwork} onDismiss={hideArtwork} />}
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="studio-nav-links">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} aria-current={active === link.href ? "location" : undefined}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="header-tools flex items-center gap-2">
          <ThemeToggle />
          <Button asChild variant="outlineLight" className="studio-nav-cta talk-effect">
            <a href={buildWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
              Let’s talk <ArrowUpRight />
            </a>
          </Button>
          <button
            id="menu-toggle"
            type="button"
            className="studio-menu-toggle lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      <div
        id="mobile-menu"
        className={cn("studio-mobile-menu lg:hidden", open && "is-open")}
        inert={!open}
      >
        <div className="min-h-0 overflow-hidden">
          <nav aria-label="Mobile" className="container-site studio-mobile-links">
            <ul>
              {navLinks.map((link, index) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={() => setOpen(false)}
                    aria-current={active === link.href ? "location" : undefined}
                  >
                    <span>0{index + 1}</span>
                    {link.label}
                    <ArrowUpRight size={16} />
                  </a>
                </li>
              ))}
            </ul>
            <Button asChild variant="gold" size="cta" className="mt-5 w-full talk-effect">
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
              >
                Let’s talk <ArrowUpRight />
              </a>
            </Button>
          </nav>
        </div>
      </div>
    </header>
  );
}
