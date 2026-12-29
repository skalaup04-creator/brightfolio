import { lazy, Suspense, useState } from "react";
import { Expand } from "lucide-react";

import {
  portfolioCategories,
  portfolioCopy,
  portfolioItems,
  type PortfolioCategory,
} from "@/lib/site-content";
import { cn } from "@/lib/utils";
import { Reveal, SectionHeading } from "./reveal";
import { ProjectMedia } from "./project-media";

const ProjectDialog = lazy(() => import("./project-dialog"));

type Filter = "All Projects" | PortfolioCategory;
const filters: Filter[] = ["All Projects", ...portfolioCategories];

export function Portfolio() {
  const [filter, setFilter] = useState<Filter>("All Projects");
  const [openId, setOpenId] = useState<string | null>(null);

  const visible =
    filter === "All Projects"
      ? portfolioItems
      : portfolioItems.filter((item) => item.category === filter);
  const openIndex = visible.findIndex((item) => item.id === openId);
  const openItem = openIndex >= 0 ? visible[openIndex] : undefined;

  const step = (direction: 1 | -1) => {
    if (openIndex < 0) return;
    const next = visible[(openIndex + direction + visible.length) % visible.length];
    if (next) setOpenId(next.id);
  };

  return (
    <section id="portfolio" className="py-20 sm:py-28 lg:py-36">
      <div className="container-site">
        <SectionHeading
          eyebrow={portfolioCopy.eyebrow}
          title={portfolioCopy.title}
          subtitle={portfolioCopy.subtitle}
        />

        <div
          role="group"
          aria-label="Filter projects by category"
          className="mt-10 flex flex-wrap gap-2"
        >
          {filters.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={filter === name}
              onClick={() => setFilter(name)}
              className={cn(
                "min-h-11 cursor-pointer border px-4 text-sm font-medium transition-colors",
                filter === name
                  ? "border-foreground bg-foreground text-background"
                  : "border-border text-foreground/75 hover:border-foreground hover:text-foreground",
              )}
            >
              {name}
            </button>
          ))}
        </div>

        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item, index) => (
            <li key={item.id}>
              <Reveal delay={(index % 3) * 70}>
                <button
                  type="button"
                  onClick={() => setOpenId(item.id)}
                  aria-label={`Open image: ${item.title}, ${item.category}, ${item.inHouse ? portfolioCopy.inHouse : portfolioCopy.study}`}
                  className="group relative block w-full cursor-pointer overflow-hidden bg-surface text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-deep"
                >
                  <ProjectMedia src={item.image} alt={item.alt} className="aspect-[4/3]" />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-linear-to-t from-black/95 via-black/35 to-transparent transition-opacity duration-300"
                  />
                  <span className="absolute top-4 left-4 rounded-full bg-ink/95 px-3 py-1 text-xs font-semibold text-white">
                    {item.inHouse ? portfolioCopy.inHouse : portfolioCopy.study}
                  </span>
                  <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-white transition-[opacity,transform] duration-300">
                    <span className="min-w-0">
                      <span className="label-tech block text-gold">{item.category}</span>
                      <span className="mt-1 block font-display text-2xl leading-tight">
                        {item.title}
                      </span>
                    </span>
                    <Expand className="size-5 shrink-0" aria-hidden="true" />
                  </span>
                </button>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>

      {openItem && (
        <Suspense
          fallback={
            <span role="status" className="sr-only">
              Loading details…
            </span>
          }
        >
          <ProjectDialog openItem={openItem} onClose={() => setOpenId(null)} step={step} />
        </Suspense>
      )}
    </section>
  );
}
