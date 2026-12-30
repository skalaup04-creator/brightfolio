import { BadgeCheck, FileCheck2, Handshake, Layers, Ruler, Sparkles } from "lucide-react";

import { whyChooseUs } from "@/lib/site-content";
import { Reveal, SectionHeading } from "./reveal";

const icons = {
  sparkles: Sparkles,
  ruler: Ruler,
  "file-check": FileCheck2,
  layers: Layers,
  handshake: Handshake,
  "badge-check": BadgeCheck,
};

export function WhyChooseUs() {
  return (
    <section id="why-us" className="studio-section bg-surface">
      <div className="container-site">
        <SectionHeading eyebrow="Why Choose Us" title="Why Work With Us?" />

        <ul className="mt-14 grid gap-x-12 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
          {whyChooseUs.map((item, index) => {
            const Icon = icons[item.icon];
            return (
              <li key={item.title} className="border-t border-border">
                <Reveal delay={(index % 3) * 80} className="h-full py-6 sm:py-8">
                  <Icon className="size-8 text-gold-deep" strokeWidth={1.25} aria-hidden="true" />
                  <h3 className="mt-5 font-display text-xl sm:text-2xl leading-tight">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                    {item.text}
                  </p>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
