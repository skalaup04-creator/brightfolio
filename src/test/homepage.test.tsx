import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { About } from "@/components/site/about";
import { Hero } from "@/components/site/hero";
import { Portfolio } from "@/components/site/portfolio";
import { Process } from "@/components/site/process";
import { Services } from "@/components/site/services";
import { buildServiceWhatsAppUrl, buildWhatsAppUrl, siteConfig } from "@/lib/site-config";
import { designStudies, portfolioItems, services, teklaService } from "@/lib/site-content";

describe("Homepage", () => {
  it("presents the workflow as three illustrated steps at the existing process anchor", () => {
    render(<Process />);
    const workflow = screen.getByRole("region", { name: "How We Bring Spaces to Life" });
    expect(workflow).toHaveAttribute("id", "process");
    const steps = within(workflow).getAllByRole("listitem");
    expect(steps).toHaveLength(3);
    steps.forEach((step, index) => expect(step).toHaveTextContent(`Stage 0${index + 1}`));
    expect(steps.map((step) => within(step).getByRole("heading").textContent)).toEqual([
      "Concept 3D Drawing",
      "Technical Drawing for Client Approval",
      "Production Drawing for Fabrication",
    ]);
    for (const step of steps) expect(within(step).getByRole("img")).toHaveAccessibleName();
  });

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
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "From Concept to Creation. We Bring Ideas to Life.",
    );
    expect(screen.getByRole("link", { name: "Explore our services" })).toHaveAttribute(
      "href",
      "#services",
    );
  });

  it("keeps the hero still on scroll and over time until a visitor changes the slide", () => {
    vi.useFakeTimers();
    const height = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(800);
    try {
      render(<Hero />);
      const image = screen.getByRole("img");
      vi.stubGlobal("scrollY", 140);
      fireEvent.scroll(window);
      act(() => vi.advanceTimersByTime(13000));
      expect(image).toHaveAttribute("alt", designStudies[0].alt);
      fireEvent.click(screen.getByRole("button", { name: "Next design study" }));
      act(() => vi.advanceTimersByTime(13000));
      expect(image).toHaveAttribute("alt", designStudies[1].alt);
      const nav = screen.getByRole("navigation", { name: "Explore service categories" });
      expect(
        within(nav)
          .getAllByRole("link")
          .map((link) => link.getAttribute("href")),
      ).toEqual(["#services", "#graphic-design", "#website-development"]);
    } finally {
      height.mockRestore();
      vi.unstubAllGlobals();
      vi.useRealTimers();
    }
  });

  it("pairs each slide with distinct copy and the correct destination", () => {
    render(<Hero />);
    const titles = new Set<string | null>();
    const descriptions = new Set<string>();
    const next = screen.getByRole("button", { name: "Next design study" });
    for (const { copy, service } of designStudies) {
      titles.add(screen.getByRole("heading", { level: 1 }).textContent);
      descriptions.add(screen.getByText(copy.description).textContent!);
      expect(screen.getByRole("link", { name: copy.services })).toHaveAttribute(
        "href",
        service ? `#${service.id}` : "#services",
      );
      expect(screen.getByRole("link", { name: copy.enquiry })).toHaveAttribute(
        "href",
        service ? buildServiceWhatsAppUrl(service.title) : buildWhatsAppUrl(),
      );
      fireEvent.click(next);
    }
    expect(titles.size).toBe(designStudies.length);
    expect(descriptions.size).toBe(designStudies.length);
  });

  it("limits key actions to the visible hero and wheel actions to its arrow buttons", () => {
    render(<Hero />);
    const region = screen.getByRole("region");
    const rect = region.getBoundingClientRect();
    const bounds = vi
      .spyOn(region, "getBoundingClientRect")
      .mockReturnValue({ ...rect, top: 0, bottom: 900 });
    const image = screen.getByRole("img");
    fireEvent.keyDown(document.body, { key: "ArrowLeft" });
    expect(image).toHaveAttribute("alt", designStudies.at(-1)!.alt);
    fireEvent.keyDown(document.body, { key: "ArrowRight" });
    fireEvent.keyDown(document.body, { key: "ArrowRight", ctrlKey: true });
    expect(fireEvent.wheel(region, { deltaY: 120 })).toBe(true);
    expect(image).toHaveAttribute("alt", designStudies[0].alt);
    const next = screen.getByRole("button", { name: "Next design study" });
    expect(fireEvent.wheel(next, { deltaY: 120 })).toBe(false);
    expect(image).toHaveAttribute("alt", designStudies[1].alt);
    bounds.mockReturnValue({ ...rect, top: -950, bottom: -50 });
    fireEvent.keyDown(document.body, { key: "ArrowLeft" });
    expect(image).toHaveAttribute("alt", designStudies[1].alt);
    bounds.mockRestore();
  });

  it("keeps enquiries separate from recipient-free sharing links for every service", () => {
    render(<Services />);
    for (const service of services) {
      const card = within(document.getElementById(service.id)!);
      expect(card.getByRole("link", { name: `Enquire Now: ${service.title}` })).toHaveAttribute(
        "href",
        buildServiceWhatsAppUrl(service.title),
      );
      const share = card.getByRole("link", { name: `Share ${service.title} on WhatsApp` });
      const url = new URL(share.getAttribute("href")!);
      expect(url.origin + url.pathname).toBe("https://wa.me/");
      expect(url.searchParams.get("text")).toBe(
        `${siteConfig.companyName} — ${service.title}\n${siteConfig.siteUrl}/#${service.id}`,
      );
      expect(card.getByRole("button")).toHaveAccessibleName(`View details: ${service.title}`);
    }
  });

  it("compares the 2D plan and 3D model on the architectural service card", () => {
    render(<Services />);
    const card = within(document.getElementById("civil-architectural-2d-to-3d")!);
    expect(card.getByRole("heading")).toHaveTextContent("Civil & Architectural 2D to 3D");
    const slider = card.getByRole("slider", { name: "Compare 2D floor plan and 3D view" });
    const plan = card.getByRole("img", { name: /Dimensioned 2D/ });
    expect(slider).toHaveValue("50");
    expect(slider).toHaveAccessibleDescription(/Drag left or right/);
    for (const value of [0, 80, 100]) {
      fireEvent.change(slider, { target: { value: String(value) } });
      expect(plan.parentElement).toHaveStyle({ clipPath: `inset(0 ${100 - value}% 0 0)` });
      expect(slider).toHaveAttribute(
        "aria-valuetext",
        `${value}% 2D plan, ${100 - value}% 3D view`,
      );
    }
  });

  it("links the second study and studio introduction to the Tekla service", () => {
    render(
      <>
        <Hero />
        <About />
        <Services />
      </>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Next design study" }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/Tekla Structures/);
    const card = document.getElementById("tekla-structures")!;
    expect(within(card).getByRole("heading")).toHaveTextContent("Tekla Structures Design");
    for (const name of ["View service", "Explore steel detailing"]) {
      expect(screen.getByRole("link", { name })).toHaveAttribute("href", "#tekla-structures");
    }
    expect(screen.getByRole("link", { name: "Discuss steelwork" })).toHaveAttribute(
      "href",
      buildServiceWhatsAppUrl(teklaService.title),
    );
    expect(teklaService.deliverables.join(" ")).toContain("fabrication drawings");
  });

  it("keeps legacy service anchors when adding the seventh service", () => {
    render(<Services />);
    expect(screen.getAllByRole("article")).toHaveLength(7);
    expect(document.getElementById("visual-merchandising")?.closest("li")).toHaveAttribute(
      "id",
      "exhibition",
    );
    expect(document.getElementById("custom-furniture")?.closest("li")).toHaveAttribute(
      "id",
      "joinery",
    );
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
