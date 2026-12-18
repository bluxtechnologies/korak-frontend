import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrandPageLoader } from "./BrandPageLoader";

describe("BrandPageLoader", () => {
  it("renders with default status role, accessible label, and no visible text", () => {
    render(<BrandPageLoader />);

    const loader = screen.getByRole("status", {
      name: "Loading Korak Digitals",
    });
    expect(loader).toBeInTheDocument();
    expect(screen.queryByText("Korak Digitals")).not.toBeInTheDocument();
    expect(screen.queryByText("Loading your workspace…")).not.toBeInTheDocument();
  });

  it("renders the full KORAK logo images for light and dark modes", () => {
    render(<BrandPageLoader />);

    const imgs = screen.getAllByAltText("Korak Digitals");
    expect(imgs).toHaveLength(2);
  });

  it("applies fullscreen styling when size is fullscreen", () => {
    render(<BrandPageLoader size="fullscreen" data-testid="fullscreen-loader" />);

    const loader = screen.getByTestId("fullscreen-loader");
    expect(loader).toHaveClass("fixed inset-0 z-50");
  });
});
