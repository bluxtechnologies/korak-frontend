import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GUEST_CONTENT } from "@/config/guest-content";
import AboutPage from "./page";

describe("AboutPage", () => {
  it("renders a single h1 heading and KORAK mission copy", () => {
    render(<AboutPage />);
    const h1s = screen.getAllByRole("heading", { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0]).toHaveTextContent(/simplicity through technology/i);
    expect(screen.getByText(/make every move easier/i)).toBeInTheDocument();
  });

  it("renders all five approved KORAK brand principles", () => {
    render(<AboutPage />);
    const principles = [
      "Simplicity",
      "Convenience",
      "Reliability",
      "Clarity",
      "Progress",
    ];
    principles.forEach((title) => {
      expect(
        screen.getByRole("heading", { level: 3, name: title })
      ).toBeInTheDocument();
    });
  });

  it("renders all six KORAK services synced with GUEST_CONTENT", () => {
    render(<AboutPage />);
    GUEST_CONTENT.services.items.forEach((item) => {
      expect(
        screen.getByRole("heading", { level: 3, name: item.title })
      ).toBeInTheDocument();
    });
  });

  it("renders both unDraw SVG illustrations and support/legal links", () => {
    render(<AboutPage />);
    expect(
      screen.getByAltText(/connected digital services platform illustration/i)
    ).toHaveAttribute("src", "/illustrations/about-mission.svg");
    expect(
      screen.getByAltText(/korak mission and progress illustration/i)
    ).toHaveAttribute("src", "/illustrations/about-values.svg");
    expect(
      screen.getByRole("link", { name: /support@korakdigital\.com/i })
    ).toHaveAttribute("href", "mailto:support@korakdigital.com");
    expect(
      screen.getByRole("link", { name: /terms of service/i })
    ).toHaveAttribute("href", "/terms");
    expect(
      screen.getByRole("link", { name: /privacy policy/i })
    ).toHaveAttribute("href", "/privacy");
  });
});
