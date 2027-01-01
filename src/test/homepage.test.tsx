import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { About } from "@/components/site/about";
import { SiteHeader } from "@/components/site/header";
import { FloatingWhatsApp, SiteFooter } from "@/components/site/footer";
import { PointerHalo } from "@/components/site/pointer-halo";
import { Hero } from "@/components/site/hero";
import { Portfolio } from "@/components/site/portfolio";
import { Process } from "@/components/site/process";
import { Services } from "@/components/site/services";
import { buildServiceWhatsAppUrl, buildWhatsAppUrl, siteConfig } from "@/lib/site-config";
import {
  designStudies,
  heroCopy,
  portfolioItems,
  services,
  teklaService,
} from "@/lib/site-content";

describe("Homepage", () => {
  it("omits the old talk links in both menus and keeps contact navigation", () => {
    render(<SiteHeader />);
    const header = screen.getByRole("banner");
    expect(header).not.toHaveTextContent(/let[’']s talk/i);
    expect(header.querySelectorAll('a[href="#contact"]')).toHaveLength(2);
    expect(within(header).getByRole("button", { name: /switch to light mode/i })).toBeInTheDocument();
  });

  it("links directly from the signage service card to the signage selection guide", () => {
    render(<Services />);
    const signage = screen.getByText("Signage Design", { selector: "h3" }).closest("article")!;
    expect(
      within(signage).getByRole("link", { name: "Explore signage types & uses" }),
    ).toHaveAttribute("href", "./signage-design/");
    expect(
      within(signage).getByRole("button", { name: "View details: Signage Design" }),
    ).toBeInTheDocument();
  });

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
    expect(screen.getByRole("img")).toHaveAttribute("alt", designStudies[0].alt);
    fireEvent.click(screen.getByRole("button", { name: "Previous design study" }));
    expect(screen.getByAltText(designStudies.at(-1)!.alt)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Next design study" }));
    expect(screen.getByRole("img")).toHaveAttribute("alt", designStudies[0].alt);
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

  it("compares the apartment on the final slide without turning a drag into a swipe", () => {
    render(<Hero />);
    const apartment = services.find((item) => item.id === "civil-architectural-2d-to-3d")!;
    const next = screen.getByRole("button", { name: "Next design study" });
    for (let i = 1; i < designStudies.length; i++) {
      expect(screen.queryByRole("slider")).not.toBeInTheDocument();
      fireEvent.click(next);
    }
    const slider = screen.getByRole("slider", { name: "Compare 2D floor plan and 3D view" });
    expect(screen.getByAltText(apartment.comparison!.planAlt)).toHaveAttribute(
      "src",
      apartment.comparison!.plan,
    );
    expect(screen.getByAltText(apartment.imageAlt)).toHaveAttribute("src", apartment.image);
    expect(slider).toHaveValue("50");
    const drag = (type: string, x: number) => {
      const event = new MouseEvent(type, { clientX: x, clientY: 150, bubbles: true });
      Object.defineProperties(event, {
        pointerType: { value: "touch" },
        isPrimary: { value: true },
        pointerId: { value: 1 },
      });
      fireEvent(slider, event);
    };
    drag("pointerdown", 150);
    fireEvent.change(slider, { target: { value: "85" } });
    drag("pointerup", 255);
    expect(slider).toHaveAttribute("aria-valuetext", "85% 2D plan, 15% 3D view");
    expect(slider).toBeInTheDocument();
    fireEvent.click(next);
    expect(screen.queryByRole("slider")).not.toBeInTheDocument();
    expect(screen.getByAltText(designStudies[0].alt)).toBeVisible();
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
      const nav = screen.getByRole("navigation", { name: "Featured services" });
      expect(
        within(nav)
          .getAllByRole("link")
          .map((link) => link.getAttribute("href")),
      ).toEqual(["#tekla-structures", "#graphic-design", "#website-development"]);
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
      descriptions.add(screen.getByText(copy.description, { collapseWhitespace: false }).textContent!);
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
    fireEvent.keyDown(document.body, { key: "ArrowLeft" });
    expect(screen.getByAltText(designStudies.at(-1)!.alt)).toBeVisible();
    fireEvent.keyDown(document.body, { key: "ArrowRight" });
    fireEvent.keyDown(document.body, { key: "ArrowRight", ctrlKey: true });
    expect(fireEvent.wheel(region, { deltaY: 120 })).toBe(true);
    expect(screen.getByRole("img")).toHaveAttribute("alt", designStudies[0].alt);
    const next = screen.getByRole("button", { name: "Next design study" });
    expect(fireEvent.wheel(next, { deltaY: 120 })).toBe(false);
    expect(screen.getByRole("img")).toHaveAttribute("alt", designStudies[1].alt);
    bounds.mockReturnValue({ ...rect, top: -950, bottom: -50 });
    fireEvent.keyDown(document.body, { key: "ArrowLeft" });
    expect(screen.getByRole("img")).toHaveAttribute("alt", designStudies[1].alt);
    bounds.mockRestore();
  });

  it("handles horizontal touch swipes without stealing vertical scrolling", () => {
    render(<Hero />);
    const region = screen.getByRole("region");
    const image = screen.getByRole("img");
    const touch = (type: string, x: number, y: number) => {
      const event = new MouseEvent(type, { clientX: x, clientY: y, bubbles: true });
      Object.defineProperties(event, {
        pointerType: { value: "touch" },
        isPrimary: { value: true },
        pointerId: { value: 1 },
      });
      fireEvent(region, event);
    };
    touch("pointerdown", 250, 200);
    touch("pointerup", 120, 204);
    expect(image).toHaveAttribute("alt", designStudies[1].alt);
    touch("pointerdown", 120, 204);
    touch("pointerup", 250, 200);
    expect(image).toHaveAttribute("alt", designStudies[0].alt);
    touch("pointerdown", 100, 200);
    touch("pointerup", 115, 50);
    expect(image).toHaveAttribute("alt", designStudies[0].alt);
  });

  it("returns home from both logos and the arrow and keeps the reveal at the top", () => {
    vi.useFakeTimers();
    try {
      render(
        <>
          <SiteHeader />
          <Hero />
          <SiteFooter />
          <FloatingWhatsApp />
        </>,
      );
      const header = screen.getByRole("banner");
      const logo = { name: siteConfig.companyName + " home" };
      expect(screen.getByRole("button", { name: /view .* logo artwork/i })).toBeInTheDocument();
      expect(header).not.toHaveAttribute("data-scrolled");
      vi.stubGlobal("scrollY", 1800);
      fireEvent.scroll(window);
      act(() => vi.advanceTimersByTime(32));
      expect(header).toHaveAttribute("data-scrolled", "true");
      expect(within(header).getByRole("link", logo)).toHaveAttribute("href", "#home");
      expect(within(screen.getByRole("contentinfo")).getByRole("link", logo)).toHaveAttribute(
        "href",
        "#home",
      );
      expect(screen.getByRole("link", { name: "Back to top" })).toHaveAttribute("href", "#home");
      vi.stubGlobal("scrollY", 0);
      fireEvent.scroll(window);
      act(() => vi.advanceTimersByTime(32));
      expect(header).not.toHaveAttribute("data-scrolled");
      expect(screen.getByRole("button", { name: /view .* logo artwork/i })).toBeInTheDocument();
    } finally {
      vi.unstubAllGlobals();
      vi.useRealTimers();
    }
  });

  it("traces the mouse in both directions, fades at rest and ignores touch", () => {
    vi.useFakeTimers();
    const media = window.matchMedia("");
    const matcher = vi
      .spyOn(window, "matchMedia")
      .mockImplementation((query) => ({ ...media, matches: query.includes("any-hover") }));
    try {
      const { container } = render(<PointerHalo />);
      const path = container.querySelector(".pointer-current path")!;
      expect(container.querySelector("svg.pointer-halo path")).toHaveAttribute(
        "d",
        expect.stringContaining("M3 3L19"),
      );
      const move = (x: number, pointerType = "mouse") => {
        const event = new MouseEvent("pointermove", { clientX: x, clientY: 350, bubbles: true });
        Object.defineProperty(event, "pointerType", { value: pointerType });
        fireEvent(document.body, event);
        act(() => vi.advanceTimersByTime(20));
      };
      move(800);
      move(650);
      expect(path.getAttribute("d")).toMatch(/^M 650 350 L .*800.0 /);
      expect(Number(path.closest("svg")?.style.opacity)).toBeGreaterThan(0.8);
      expect(path).toHaveAttribute("stroke-width", "4.5");
      const stars = Array.from(container.querySelectorAll(".pointer-spark"));
      expect(
        stars.filter((star) => Number(star.getAttribute("opacity")) > 0).length,
      ).toBeGreaterThan(5);
      move(705);
      expect(path.getAttribute("d")).toMatch(/^M 705 350 L .*650.0 /);
      act(() => vi.advanceTimersByTime(300));
      expect(path).not.toHaveAttribute("d");
      expect(stars.every((star) => Number(star.getAttribute("opacity")) === 0)).toBe(true);
      move(220, "touch");
      expect(path).not.toHaveAttribute("d");
    } finally {
      matcher.mockRestore();
      vi.useRealTimers();
    }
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

  it("links the technical shortcut and studio introduction to the Tekla service", () => {
    render(
      <>
        <Hero />
        <About />
        <Services />
      </>,
    );
    const card = document.getElementById("tekla-structures")!;
    expect(within(card).getByRole("heading")).toHaveTextContent("Tekla Structures Design");
    for (const name of [heroCopy.shortcuts[0].label, "Explore steel detailing"]) {
      expect(screen.getByRole("link", { name })).toHaveAttribute("href", "#tekla-structures");
    }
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
