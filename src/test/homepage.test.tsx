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
import { heroCopy, portfolioItems, services, teklaService } from "@/lib/site-content";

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

  it("keeps one homepage and links directly to each featured service", () => {
    render(<Hero />);
    const title = screen.getByRole("heading", { level: 1 });
    fireEvent.keyDown(title, { key: "ArrowRight" });
    fireEvent.wheel(title, { deltaY: 80 });
    expect(title).toHaveTextContent(heroCopy.heading);
    expect(screen.getByText(heroCopy.description)).toBeInTheDocument();
    expect(screen.getByRole("img")).toHaveAttribute("alt", heroCopy.imageAlt);
    expect(screen.queryByRole("button")).toBeNull();
    for (const link of heroCopy.shortcuts) {
      expect(screen.getByRole("link", { name: link.label })).toHaveAttribute("href", link.href);
    }
    expect(screen.getByRole("link", { name: heroCopy.enquiry })).toHaveAttribute(
      "href",
      buildWhatsAppUrl(),
    );
    expect(screen.getByRole("link", { name: heroCopy.services })).toHaveAttribute(
      "href",
      "#services",
    );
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
      const move = (x: number, pointerType = "mouse") => {
        const event = new MouseEvent("pointermove", { clientX: x, clientY: 350, bubbles: true });
        Object.defineProperty(event, "pointerType", { value: pointerType });
        fireEvent(document.body, event);
        act(() => vi.advanceTimersByTime(20));
      };
      move(800);
      move(650);
      expect(path.getAttribute("d")).toMatch(/^M 650 350 L .*800.0 /);
      move(705);
      expect(path.getAttribute("d")).toMatch(/^M 705 350 L .*650.0 /);
      act(() => vi.advanceTimersByTime(300));
      expect(path).not.toHaveAttribute("d");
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
