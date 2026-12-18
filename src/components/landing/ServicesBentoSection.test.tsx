import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GUEST_CONTENT } from "@/config/guest-content";
import { ServicesBentoSection } from "./ServicesBentoSection";

describe("ServicesBentoSection", () => {
  it("renders the section with id='services' and correct aria-labelledby", () => {
    const { container } = render(<ServicesBentoSection />);
    const section = container.querySelector("section#services");
    expect(section).toBeInTheDocument();
    expect(section).toHaveAttribute("aria-labelledby", "services-heading");
  });

  it("renders the section heading and description from GUEST_CONTENT", () => {
    render(<ServicesBentoSection />);

    const h2 = screen.getByRole("heading", {
      level: 2,
      name: GUEST_CONTENT.services.sectionTitle,
    });
    expect(h2).toBeInTheDocument();
    expect(h2).toHaveAttribute("id", "services-heading");

    expect(
      screen.getByText(GUEST_CONTENT.services.sectionDescription)
    ).toBeInTheDocument();
  });

  it("renders all four service cards with titles, descriptions, and registration links", () => {
    render(<ServicesBentoSection />);

    expect(GUEST_CONTENT.services.items).toHaveLength(4);

    GUEST_CONTENT.services.items.forEach((service) => {
      const cardTitle = screen.getByRole("heading", {
        level: 3,
        name: service.title,
      });
      expect(cardTitle).toBeInTheDocument();
      expect(screen.getByText(service.description)).toBeInTheDocument();

      const ctaLink = screen.getByRole("link", {
        name: `${service.ctaLabel}: ${service.title}`,
      });
      expect(ctaLink).toHaveAttribute("href", service.href);
    });
  });

  it("ensures strict heading hierarchy starting at H2 without skipping levels", () => {
    const { container } = render(<ServicesBentoSection />);

    const h1 = container.querySelector("h1");
    expect(h1).not.toBeInTheDocument();

    const h2s = screen.getAllByRole("heading", { level: 2 });
    expect(h2s).toHaveLength(1);

    const h3s = screen.getAllByRole("heading", { level: 3 });
    expect(h3s).toHaveLength(4);

    const h4 = container.querySelector("h4");
    expect(h4).not.toBeInTheDocument();
  });
});
