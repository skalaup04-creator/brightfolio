import { lazy, Suspense, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Expand } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  portfolioCategories,
  portfolioCopy,
  portfolioItems,
  type PortfolioCategory,
} from "@/lib/site-content";
import { SectionHeading } from "./reveal";
import { ProjectMedia } from "./project-media";

const ProjectDialog = lazy(() => import("./project-dialog"));

type Filter = "All Projects" | PortfolioCategory;
const filters: Filter[] = ["All Projects", ...portfolioCategories];
const previewSize = 5;

export function Portfolio() {
  const [filter, setFilter] = useState<Filter>("All Projects");
  const [expanded, setExpanded] = useState(false);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const all = filter === "All Projects";
  const matching = all ? portfolioItems : portfolioItems.filter((item) => item.category === filter);

  const openItem = openIndex === null ? undefined : matching[openIndex];

  function chooseFilter(value: Filter) {
    setFilter(value);
    setExpanded(false);
  }

  function toggleGallery() {
    setExpanded(!expanded);
    requestAnimationFrame(() => {
      const target = expanded ? list.current : list.current?.children[previewSize];
      target?.querySelector("button")?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "start" });
    });
  }

  return (
    <section id="portfolio" className="studio-section">
      <div className="container-site">
        <SectionHeading
          eyebrow={portfolioCopy.eyebrow}
          title={portfolioCopy.title}
          subtitle={portfolioCopy.subtitle}
        />
        <div role="group" aria-label="Filter projects by category" className="project-filters">
          {filters.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={filter === name}
              onClick={() => chooseFilter(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <label className="my-7 flex items-center justify-between gap-3 border-y border-border py-2 sm:hidden">
          <span className="text-sm font-semibold text-muted-foreground">Filter by</span>
          <select
            className="h-11 min-w-0 max-w-[72%] bg-transparent pr-1 text-sm font-bold"
            value={filter}
            onChange={(event) => chooseFilter(event.target.value as Filter)}
          >
            {filters.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <span role="status" className="sr-only">
          {matching.length} projects in {filter}
        </span>
        <ul
          ref={list}
          id="projects"
          className="project-list"
          data-featured={all || matching.length === 2}
        >
          {matching.map((item, index) => (
            <li key={item.id} hidden={all && !expanded && index >= previewSize}>
              <button
                type="button"
                onClick={(event) => {
                  trigger.current = event.currentTarget;
                  setOpenIndex(index);
                }}
                aria-haspopup="dialog"
                aria-label={`Open image: ${item.title}, ${item.category}, ${item.inHouse ? portfolioCopy.inHouse : portfolioCopy.study}`}
                className="project-tile"
              >
                <ProjectMedia
                  src={item.image}
                  alt={item.alt}
                  className={item.alignTop ? "[&_img]:object-top" : ""}
                />
                <span className="project-caption">
                  <span>
                    <span className="project-category">
                      {item.category} · {item.inHouse ? portfolioCopy.inHouse : portfolioCopy.study}
                    </span>
                    <span className="project-title">{item.title}</span>
                  </span>
                  <Expand size={19} aria-hidden="true" />
                </span>
              </button>
            </li>
          ))}
        </ul>
        {all && matching.length > previewSize && (
          <div className="mt-12 text-center">
            <Button
              variant="outlineDark"
              size="xl"
              onClick={toggleGallery}
              aria-expanded={expanded}
              aria-controls="projects"
            >
              {expanded ? (
                <>
                  Show fewer projects <ArrowUp />
                </>
              ) : (
                <>
                  View all {matching.length} projects <ArrowDown />
                </>
              )}
            </Button>
          </div>
        )}
      </div>
      {openItem && (
        <Suspense
          fallback={
            <span role="status" className="sr-only">
              Loading image…
            </span>
          }
        >
          <ProjectDialog
            openItem={openItem}
            onClose={() => {
              setOpenIndex(null);
              trigger.current?.focus({ preventScroll: true });
            }}
            step={(direction) =>
              setOpenIndex((index) =>
                index === null ? null : (index + direction + matching.length) % matching.length,
              )
            }
          />
        </Suspense>
      )}
    </section>
  );
}
