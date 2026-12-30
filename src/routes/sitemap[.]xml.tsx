import sitemap from "../../public/sitemap.xml?raw";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () => new Response(sitemap, { headers: { "Content-Type": "application/xml" } }),
    },
  },
});
