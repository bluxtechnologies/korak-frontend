import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SubpageHeader } from "./SubpageHeader";

describe("SubpageHeader", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders a left back link and a centred h1 title", () => {
    render(
      <SubpageHeader
        title="Mobile Data"
        description="Choose a data bundle for your recipient."
        fallbackHref="/services"
        backLabel="Back to Services"
      />
    );

    const backLink = screen.getByRole("link", { name: "Back to Services" });
    expect(backLink).toHaveAttribute("href", "/services");

    const heading = screen.getByRole("heading", { level: 1, name: "Mobile Data" });
    expect(heading).toHaveClass("text-center");
    expect(
      screen.getByText("Choose a data bundle for your recipient.")
    ).toBeInTheDocument();
  });

  it("uses window.history.back() when browser history is available", () => {
    const backSpy = vi.fn();
    Object.defineProperty(window, "history", {
      value: { length: 3, back: backSpy },
      configurable: true,
    });

    render(
      <SubpageHeader
        title="Airtime"
        fallbackHref="/services"
        backLabel="Back to Services"
      />
    );

    fireEvent.click(screen.getByRole("link", { name: "Back to Services" }));
    expect(backSpy).toHaveBeenCalledTimes(1);
  });
});
