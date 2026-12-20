import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ROUTES } from "@/config/navigation";
import { ServiceUnavailable } from "./ServiceUnavailable";

describe("ServiceUnavailable", () => {
  it("renders headline, maintenance message, badge, and navigation CTAs", () => {
    render(
      <ServiceUnavailable
        headline="Airtime Service Unavailable"
        message="Airtime recharge is currently undergoing scheduled maintenance. Please check back shortly."
      />
    );

    expect(screen.getByTestId("service-unavailable")).toBeInTheDocument();
    expect(screen.getByText("Scheduled Maintenance")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Airtime Service Unavailable" })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Airtime recharge is currently undergoing scheduled maintenance. Please check back shortly."
      )
    ).toBeInTheDocument();

    expect(screen.getByRole("link", { name: /back to home/i })).toHaveAttribute(
      "href",
      ROUTES.OVERVIEW
    );
    expect(screen.getByRole("link", { name: /check wallet/i })).toHaveAttribute(
      "href",
      ROUTES.WALLET
    );
  });

  it("invokes onRetry when Retry button is clicked", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(<ServiceUnavailable onRetry={onRetry} />);

    await user.click(screen.getByRole("button", { name: /retry/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
