import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import VpnPage, { metadata } from "./page";
import * as vpnApi from "@/features/vpn/api";

vi.mock("@/features/services", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/features/services")>();
  return {
    ...actual,
    fetchServiceStatus: vi.fn().mockResolvedValue({
      code: "vpn",
      name: "VPN Subscriptions",
      is_active: true,
    }),
  };
});

vi.mock("@/features/vpn/api", async (importOriginal) => {
  const actual = await importOriginal<typeof vpnApi>();
  return {
    ...actual,
    getVpnPlans: vi.fn(),
    getVpnOrders: vi.fn(),
  };
});

describe("VpnPage", () => {
  afterEach(() => {
    vi.clearAllMocks();
    vi.unstubAllEnvs();
  });

  it("defines correct page metadata", () => {
    expect(metadata.title).toBe("VPN Subscriptions | Korak Digitals");
    expect(metadata.description).toContain("VPN subscriptions");
  });

  it("renders VPN Subscriptions heading and loaded plans", async () => {
    vi.mocked(vpnApi.getVpnPlans).mockResolvedValue([
      {
        id: "01JMCZ77D34R33E893P14D8W4B",
        name: "PureVPN 3 Months",
        slug: "purevpn-3-months-provider",
        brand: "purevpn",
        duration_label: "3 Months",
        duration_months: 3,
        fulfillment_type: "provider",
        price_kobo: 850000,
        price_ngn: "8500.00",
        description: "3-month PureVPN subscription delivered to your email.",
        features: [],
        in_stock: true,
        available_stock: null,
        is_active: true,
      },
    ]);
    vi.mocked(vpnApi.getVpnOrders).mockResolvedValue({ data: [] });

    render(<VpnPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: "VPN Subscriptions" })
    ).toBeInTheDocument();
    expect(await screen.findByText("PureVPN 3 Months")).toBeInTheDocument();
  });

  it("shows error state and never renders mock plans when API fails in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.mocked(vpnApi.getVpnPlans).mockRejectedValue(
      new Error("VPN service offline")
    );
    vi.mocked(vpnApi.getVpnOrders).mockRejectedValue(
      new Error("VPN service offline")
    );

    render(<VpnPage />);

    await waitFor(() => {
      expect(screen.getByTestId("vpn-error-alert")).toBeInTheDocument();
    });
    expect(screen.queryByText(/London Dedicated Node/i)).not.toBeInTheDocument();
  });
});
