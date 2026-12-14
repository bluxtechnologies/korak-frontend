import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import DataPage from "./page";

describe("DataPage (F16.2)", () => {
  it("renders page header, navigation actions, and data view", () => {
    render(<DataPage />);

    expect(
      screen.getByRole("heading", { name: "Mobile Data" })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Choose a data bundle for your recipient/i)
    ).toBeInTheDocument();
    const backLink = screen.getByRole("link", { name: /Back to Services/i });
    expect(backLink).toHaveAttribute("href", "/services");
    expect(screen.getByTestId("data-view")).toBeInTheDocument();
  });
});
