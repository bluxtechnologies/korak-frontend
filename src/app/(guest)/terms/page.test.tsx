import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import TermsPage from "./page";
import { GUEST_CONTENT } from "@/config/guest-content";

describe("TermsPage (F7A.3)", () => {
  it("renders a single h1 heading matching the terms of service title", () => {
    render(<TermsPage />);
    const h1Headings = screen.getAllByRole("heading", { level: 1 });
    expect(h1Headings).toHaveLength(1);
    expect(h1Headings[0]).toHaveTextContent(GUEST_CONTENT.termsOfService.title);
  });

  it("does not render the draft banner once legal copy is finalized and shows document switcher + support contact", () => {
    render(<TermsPage />);
    expect(screen.queryByTestId("legal-draft-banner")).not.toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: /legal documents/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /support@korakdigital\.com/i })
    ).toHaveAttribute("href", "mailto:support@korakdigital.com");
  });

  it("renders an accessible table of contents anchor list linking to all terms sections", () => {
    render(<TermsPage />);
    const nav = screen.getByRole("navigation", { name: /table of contents/i });
    expect(nav).toBeInTheDocument();

    GUEST_CONTENT.termsOfService.sections.forEach((sec) => {
      const link = screen.getByRole("link", { name: sec.title });
      expect(link).toHaveAttribute("href", `#${sec.id}`);
    });
  });

  it("renders logical h2 section headings", () => {
    render(<TermsPage />);
    const h2Headings = screen.getAllByRole("heading", { level: 2 });
    expect(h2Headings.length).toBe(GUEST_CONTENT.termsOfService.sections.length);
  });
});
