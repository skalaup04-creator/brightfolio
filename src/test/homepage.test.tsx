import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Hero } from "@/components/site/hero";
import { Portfolio } from "@/components/site/portfolio";
import { Services } from "@/components/site/services";
import { buildServiceWhatsAppUrl, buildWhatsAppUrl } from "@/lib/site-config";
import { designStudies, portfolioItems, services } from "@/lib/site-content";

describe("Homepage", () => {
  it("cycles through the studio images while keeping the enquiry and services links", () => {
    render(<Hero />);
    const image = screen.getByRole("img");
    expect(image).toHaveAttribute("alt", designStudies[0].alt);
    fireEvent.click(screen.getByRole("button", { name: "Previous design study" }));
    expect(image).toHaveAttribute("alt", designStudies.at(-1)!.alt);
    fireEvent.click(screen.getByRole("button", { name: "Next design study" }));
    expect(image).toHaveAttribute("alt", designStudies[0].alt);
    expect(screen.getByRole("link", { name: "Discuss your project" })).toHaveAttribute(
      "href",
      buildWhatsAppUrl(),
    );
    expect(screen.getByRole("link", { name: "Explore services" })).toHaveAttribute(
      "href",
      "#services",
    );
  });

  it("keeps an anchored card and tailored WhatsApp enquiry for each service", () => {
    render(<Services />);
    for (const service of services) {
      const card = within(document.getElementById(service.id)!);
      expect(card.getByRole("link")).toHaveAttribute(
        "href",
        buildServiceWhatsAppUrl(service.title),
      );
      expect(card.getByRole("button")).toHaveAccessibleName(`View details: ${service.title}`);
    }
  });

  it("filters projects using both the category controls and the mobile selector", () => {
    render(<Portfolio />);
    const projects = () => screen.getAllByRole("button", { name: /^Open image:/ });
    const category = "Signage";
    const matching = portfolioItems.filter((p) => p.category === category);
    fireEvent.click(screen.getByRole("button", { name: category }));
    expect(projects()).toHaveLength(matching.length);
    expect(screen.getByRole("combobox")).toHaveValue(category);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "All Projects" } });
    expect(screen.getByRole("button", { name: "All Projects" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(
      screen.getByRole("button", { name: `View all ${portfolioItems.length} projects` }),
    ).toHaveAttribute("aria-expanded", "false");
  });
});
