import { Box, DraftingCompass, FileBox } from "lucide-react";

import { processCopy, processStages } from "@/lib/site-content";
import { ProjectMedia } from "./project-media";
import { Reveal } from "./reveal";

const icons = { concept: Box, approval: DraftingCompass, fabrication: FileBox };

export function Process() {
  return (
    <section id="process" className="workflow text-ink-foreground" aria-labelledby="workflow-title">
      <div className="container-site">
        <Reveal className="workflow-heading">
          <p className="workflow-label">{processCopy.eyebrow}</p>
          <h2 id="workflow-title">
            {processCopy.title} <span>{processCopy.accent}</span>
          </h2>
          <p>{processCopy.subtitle}</p>
        </Reveal>
        <ol className="workflow-steps">
          {processStages.map((stage, index) => {
            const Icon = icons[stage.id];
            return (
              <li key={stage.id}>
                <Reveal delay={index * 80} className="workflow-card">
                  <ProjectMedia src={stage.image} alt={stage.imageAlt} />
                  <div className="workflow-body">
                    <div className="workflow-stage">
                      <div>
                        <p className="workflow-label">Stage {stage.number}</p>
                        <h3>{stage.title}</h3>
                      </div>
                      <span className="workflow-icon" aria-hidden="true">
                        <Icon strokeWidth={1.35} />
                      </span>
                    </div>
                    <p>{stage.description}</p>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
