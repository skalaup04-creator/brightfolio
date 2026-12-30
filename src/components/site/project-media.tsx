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
  return (
    <span className={cn("project-media block overflow-hidden", className)}>
      <img
        {...responsiveImage(src, "auto, (min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw")}
        alt={alt}
        className="size-full object-cover"
        loading="lazy"
        decoding="async"
      />
    </span>
  );
}
