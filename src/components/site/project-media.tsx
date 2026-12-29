import { cn } from "@/lib/utils";
import { responsiveImage } from "@/lib/responsive-images";

export function ProjectMedia({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const lit = /signage|exhibition|joinery|merchandising/.test(src) && !src.includes("signage-2");
  // Both layers must select the same resource, including the decorative light effect.
  const image = responsiveImage(
    src,
    "auto, (min-width: 1312px) 400px, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw",
  );
  return (
    <span className={cn("project-media block", className)}>
      <img {...image} alt={alt} loading="lazy" decoding="async" />
      {lit && (
        <img
          className="lamp"
          {...image}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
        />
      )}
    </span>
  );
}
