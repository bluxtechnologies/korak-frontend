import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ServicesCatalogPage from "./page";

vi.mock("@/features/services/api", async () => {
  const actual = await vi.importActual<typeof import("@/features/services/api")>(
    "@/features/services/api"
  );
  return {
    ...actual,
    fetchAllServicesStatus: vi.fn().mockResolvedValue([]),
  };
});

describe("ServicesCatalogPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders app-inspired service tiles with icons and names", () => {
    render(<ServicesCatalogPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Services" })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", { name: "Back to Home" })
    ).toHaveAttribute("href", "/overview");

    expect(screen.getByRole("link", { name: "Airtime" })).toHaveAttribute("href", "/airtime");
    expect(screen.getByRole("link", { name: "Data" })).toHaveAttribute("href", "/data");
    expect(screen.getByRole("link", { name: "Virtual Numbers" })).toHaveAttribute(
      "href",
      "/virtual-numbers"
    );
    expect(screen.getByRole("link", { name: "VPN" })).toHaveAttribute("href", "/vpn");
    expect(screen.getByRole("link", { name: "Buy Accounts" })).toHaveAttribute(
      "href",
      "/social-media/buy"
    );
    expect(screen.getByRole("link", { name: "Social Boost" })).toHaveAttribute(
      "href",
      "/social-media/boost"
    );
    expect(screen.getByRole("link", { name: "Wallet" })).toHaveAttribute("href", "/wallet");
  });

  it("filters services via the search input", async () => {
    const user = userEvent.setup();
    render(<ServicesCatalogPage />);

    await user.type(screen.getByRole("searchbox", { name: /search services/i }), "virtual");

    expect(screen.getByRole("link", { name: "Virtual Numbers" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Airtime" })).not.toBeInTheDocument();
  });
});
