import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { AuthHeroShowcase } from "./AuthHeroShowcase";

describe("AuthHeroShowcase Component", () => {
  it("renders the Korak headline and supporting line", () => {
    render(<AuthHeroShowcase />);

    expect(
      screen.getByRole("heading", {
        name: /everything digital\. one platform\./i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/your everyday connectivity and digital services/i)
    ).toBeInTheDocument();
  });

  it("renders the three rotating platform messages", () => {
    render(<AuthHeroShowcase />);

    expect(screen.getAllByText(/virtual numbers/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/airtime & data/i).length).toBeGreaterThan(0);
    expect(
      screen.getAllByText(/everyday digital essentials, in one place/i).length
    ).toBeGreaterThan(0);
  });

  it("exposes each message as a tab", () => {
    render(<AuthHeroShowcase />);

    expect(screen.getByRole("tab", { name: /virtual numbers/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /airtime & data/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /^korak$/i })).toBeInTheDocument();
  });
});
