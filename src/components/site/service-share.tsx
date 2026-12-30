import { Share2 } from "lucide-react";

import { buildServiceShareUrl } from "@/lib/site-config";
import type { Service } from "@/lib/site-content";
import { WhatsAppIcon } from "./brand";

export function ServiceShare({
  service,
  compact = false,
}: {
  service: Service;
  compact?: boolean;
}) {
  const label = `Share ${service.title} on WhatsApp`;
  return (
    <a
      className={compact ? "service-share service-share-badge" : "service-share"}
      href={buildServiceShareUrl(service)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
    >
      {compact ? <WhatsAppIcon className="size-4" /> : <Share2 size={17} aria-hidden="true" />}
      {compact ? "Share" : "Share on WhatsApp"}
    </a>
  );
}
