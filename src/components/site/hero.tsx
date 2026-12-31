import { ArrowDown, ArrowRight } from "lucide-react";
import { heroCopy } from "@/lib/site-content";
import { buildWhatsAppUrl } from "@/lib/site-config";
import { WhatsAppIcon } from "./brand";

const icons = {
  technical: (
    <>
      <path d="M30 7V2m-5 17L9 49l4 3 17-29 17 29 4-3-16-30M12 51l-2 5m38-5 2 5M30 21v8" />
      <circle cx="30" cy="14" r="7" />
      <circle cx="30" cy="14" r="1.8" fill="currentColor" stroke="none" />
      <path className="hero-g" d="M9 36q21 12 42 0M30 38v7" />
    </>
  ),
  branding: (
    <>
      <path d="M30 6 13.5 34l10 14h13l10-14L30 6Zm0 2v21m-8 20v5h16v-5M16 37l8 3m20-3-8 3" />
      <circle cx="30" cy="32" r="3.5" />
      <path d="M6 27C6 16 16 6 27 6m6 0c11 0 21 10 21 21" className="hero-g" />
      <path className="hero-g" d="M27 3h6v6h-6zM3 27h5v5H3zm49 0h5v5h-5z" />
    </>
  ),
  web: (
    <>
      <rect x="7" y="9" width="46" height="34" rx="2.5" />
      <path d="M7 43h46l5 7q0 2-3 2H5q-3 0-3-2ZM26 47h8" />
      <path d="m22 20-7 6 7 6m16-12 7 6-7 6M33 17l-6 18" className="hero-g" />
    </>
  ),
};

export function Hero() {
  return (
    <section id="home" tabIndex={-1} aria-labelledby="studio-title" className="studio-hero">
      <div className="hero-scene">
        <img
          src={heroCopy.image}
          fetchPriority="high"
          width={1672}
          height={941}
          alt={heroCopy.imageAlt}
        />
      </div>
      <div className="hero-stage">
        <div className="hero-copy">
          <h1 id="studio-title">
            <span>{heroCopy.heading}</span>{" "}
            <span>
              <em>{heroCopy.accent}</em> {heroCopy.secondLine}
            </span>
          </h1>
          <p>{heroCopy.description}</p>
          <div className="hero-actions">
            <a
              className="hero-action hero-gold"
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon className="hero-wa" />
              {heroCopy.enquiry}
            </a>
            <a className="hero-action hero-outline" href="#services">
              {heroCopy.services} <ArrowDown size="1.2em" aria-hidden="true" />
            </a>
          </div>
        </div>
        <nav className="hero-shortcuts" aria-label="Featured services">
          {heroCopy.shortcuts.map(({ icon, label, href }, index) => {
            const [first, second] = label.split(" & ");
            return (
              <a className="hero-shortcut" key={href} href={href} aria-label={label}>
                <svg className="hero-pict" viewBox="0 0 60 60" aria-hidden="true">
                  {icons[icon]}
                </svg>
                <span className="hero-title">
                  <b>0{index + 1}.</b> {first} &amp;
                  <br /> {second}
                </span>
                <span className="hero-go">
                  <ArrowRight strokeWidth={1.7} aria-hidden="true" />
                </span>
              </a>
            );
          })}
        </nav>
      </div>
    </section>
  );
}
