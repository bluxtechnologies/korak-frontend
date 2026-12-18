import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GUEST_CONTENT } from "@/config/guest-content";
import { HeroSection } from "./HeroSection";

describe("HeroSection", () => {
  it("renders a single h1 heading with the finalized headline", () => {
    render(<HeroSection />);
    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent(/Digital Services\./i);
    expect(headings[0]).toHaveTextContent(/Simplified\./i);
  });

  it("renders the supporting description text", () => {
    render(<HeroSection />);
    expect(screen.getByText(GUEST_CONTENT.hero.support)).toBeInTheDocument();
  });

  it("renders primary 'Get Started' and secondary 'Explore Our Services' CTAs", () => {
    render(<HeroSection />);
    const primaryBtn = screen.getByRole("link", { name: /get started/i });
    const secondaryBtn = screen.getByRole("link", {
      name: /explore our services/i,
    });

    expect(primaryBtn).toHaveAttribute("href", "/register");
    expect(secondaryBtn).toHaveAttribute("href", "#services");
  });

  it("ensures oversized mockups and floating ambient elements are not rendered", () => {
    render(<HeroSection />);
    expect(
      screen.queryByAltText(/korak digitals account dashboard/i)
    ).not.toBeInTheDocument();
    expect(screen.queryByTestId("hero-grid-pattern")).not.toBeInTheDocument();
    expect(screen.queryByTestId("hero-ambient-glow")).not.toBeInTheDocument();
  });

  it("renders all four core Korak services in the hero list", () => {
    render(<HeroSection />);
    const servicesList = screen.getByRole("list", { name: "Korak services" });
    expect(servicesList).toBeInTheDocument();

    GUEST_CONTENT.services.items.forEach((item) => {
      expect(screen.getByText(item.title)).toBeInTheDocument();
    });
  });
});
