import { useId, useState } from "react";
import { ChevronLeft, ChevronRight, MoveHorizontal } from "lucide-react";
import type { Service } from "@/lib/site-content";

export function PlanComparison({ service }: { service: Service }) {
  const [split, setSplit] = useState(50);
  const hint = useId();
  const { comparison } = service;
  if (!comparison) return null;

  return (
    <figure className="plan-comparison">
      <div className="plan-stage">
        <div className="plan-view plan-model">
          <img
            src={service.image}
            alt={service.imageAlt}
            width={1344}
            height={756}
            loading="lazy"
            draggable={false}
          />
          <span aria-hidden="true">3D</span>
        </div>
        <div
          className="plan-view plan-drawing"
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        >
          <img
            src={comparison.plan}
            alt={comparison.planAlt}
            width={1344}
            height={756}
            loading="lazy"
            draggable={false}
          />
          <span aria-hidden="true">2D</span>
        </div>
        <div className="plan-divider" style={{ left: `${split}%` }} aria-hidden="true">
          <span>
            <ChevronLeft size={18} />
            <ChevronRight size={18} />
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          aria-label="Compare 2D floor plan and 3D view"
          aria-valuetext={`${split}% 2D plan, ${100 - split}% 3D view`}
          aria-describedby={hint}
          onChange={(event) => setSplit(event.currentTarget.valueAsNumber)}
        />
      </div>
      <figcaption>
        <MoveHorizontal aria-hidden="true" size={20} />
        <span id={hint}>{comparison.instruction}</span>
      </figcaption>
    </figure>
  );
}
