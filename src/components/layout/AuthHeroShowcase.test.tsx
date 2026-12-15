import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { AuthHeroShowcase } from "./AuthHeroShowcase";

describe("AuthHeroShowcase Component", () => {
  it("renders Korak Digitals white logo and headline on the crimson brand panel", () => {
    render(<AuthHeroShowcase />);

    expect(screen.getByAltText("Korak Digitals")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /everything digital, all in one place\./i })
    ).toBeInTheDocument();
  });

  it("renders all three key platform highlights with descriptions", () => {
    render(<AuthHeroShowcase />);

    expect(screen.getByText(/instant airtime & data/i)).toBeInTheDocument();
    expect(screen.getByText(/encrypted vpn & virtual numbers/i)).toBeInTheDocument();
    expect(screen.getByText(/one secure wallet/i)).toBeInTheDocument();
  });

  it("renders platform availability footer note", () => {
    render(<AuthHeroShowcase />);

    expect(
      screen.getByText(/available on web, iphone, and android/i)
    ).toBeInTheDocument();
  });
});
