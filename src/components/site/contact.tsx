import { Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import { buildMailtoUrl, buildWhatsAppUrl, siteConfig } from "@/lib/site-config";
import { WhatsAppIcon } from "./brand";
import { Reveal } from "./reveal";

export function Contact() {
  return (
    <section id="contact" className="studio-section bg-ink text-ink-foreground">
      <Reveal className="container-site text-center">
        <p className="label-tech text-gold">Contact</p>
        <h2 className="mx-auto mt-6 text-[clamp(2.75rem,5.7vw,6rem)] leading-[1.06]">
          Have a Project <em className="accent-type">in Mind?</em>
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
          Let's discuss your requirements and turn your ideas into reality.
        </p>

        <div className="mx-auto mt-10 flex max-w-lg flex-col gap-3 sm:flex-row sm:justify-center">
          <Button asChild variant="gold" size="xl" className="w-full sm:w-auto sm:flex-1">
            <a href={buildWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon />
              Chat on WhatsApp
            </a>
          </Button>
          <Button asChild variant="outlineLight" size="xl" className="w-full sm:w-auto sm:flex-1">
            <a href={buildMailtoUrl()}>
              <Mail />
              Send an Email
            </a>
          </Button>
        </div>

        <ul className="mt-10 flex flex-col items-center justify-center gap-x-8 gap-y-2 text-sm text-ink-muted sm:flex-row sm:flex-wrap">
          {siteConfig.whatsappNumbers.map((entry) => (
            <li key={entry.number}>
              <a
                href={buildWhatsAppUrl(siteConfig.defaultWhatsAppMessage, entry.number)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center transition-colors hover:text-gold"
              >
                {entry.region}: {entry.display}
              </a>
            </li>
          ))}
          <li>
            <a
              href={buildMailtoUrl()}
              className="inline-flex min-h-11 items-center break-all transition-colors hover:text-gold"
            >
              {siteConfig.email}
            </a>
          </li>
        </ul>
      </Reveal>
    </section>
  );
}
