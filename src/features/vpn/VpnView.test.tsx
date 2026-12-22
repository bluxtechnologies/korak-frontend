import * as React from "react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { VpnView } from "./VpnView";
import * as vpnApi from "./api";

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

vi.mock("@/components/ui/sonner", () => ({
  showToast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

const MOCK_PLANS: vpnApi.VpnPlan[] = [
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
    features: ["Multi-device support", "Email activation"],
    in_stock: true,
    available_stock: null,
    is_active: true,
  },
  {
    id: "01JMCZ88E11R33E893P14D9X1C",
    name: "Surfshark 1 Month",
    slug: "surfshark-1-month-stock",
    brand: "surfshark",
    duration_label: "1 Month",
    duration_months: 1,
    fulfillment_type: "stock",
    price_kobo: 750000,
    price_ngn: "7500.00",
    description: "Instant credential delivery.",
    features: [],
    in_stock: true,
    available_stock: 12,
    is_active: true,
  },
  {
    id: "01JMCZ88E11R33E893P14D9X2D",
    name: "ExpressVPN 1 Month",
    slug: "expressvpn-1-month-stock",
    brand: "expressvpn",
    duration_label: "1 Month",
    duration_months: 1,
    fulfillment_type: "stock",
    price_kobo: 950000,
    price_ngn: "9500.00",
    description: "Sold out plan.",
    features: [],
    in_stock: false,
    available_stock: 0,
    is_active: true,
  },
];

const MOCK_ORDERS: vpnApi.VpnOrder[] = [
  {
    id: "01JMCZ99F22R33E893P14E0Y2D",
    reference: "VPN-A1B2C3D4E5F6",
    status: "active",
    fulfillment_type: "stock",
    delivery_email: "customer@example.com",
    amount_kobo: 750000,
    amount_ngn: "7500.00",
    refunded_amount_kobo: 0,
    currency: "NGN",
    has_deliverables: true,
    is_revealed: false,
    reveal_count: 0,
    revealed_at: null,
    failure_reason: null,
    plan: {
      id: "01JMCZ88E11R33E893P14D9X1C",
      name: "Surfshark 1 Month",
      slug: "surfshark-1-month-stock",
      brand: "surfshark",
      duration_label: "1 Month",
    },
    completed_at: "2026-12-21T20:00:00+00:00",
    refunded_at: null,
    created_at: "2026-12-21T20:00:00+00:00",
  },
  {
    id: "01JMCZ99F22R33E893P14E0Y3E",
    reference: "VPN-X9Y8Z7W6V5U4",
    status: "active",
    fulfillment_type: "provider",
    delivery_email: "buyer@example.com",
    amount_kobo: 850000,
    amount_ngn: "8500.00",
    refunded_amount_kobo: 0,
    currency: "NGN",
    has_deliverables: true,
    is_revealed: false,
    reveal_count: 0,
    revealed_at: null,
    failure_reason: null,
    plan: {
      id: "01JMCZ77D34R33E893P14D8W4B",
      name: "PureVPN 3 Months",
      slug: "purevpn-3-months-provider",
      brand: "purevpn",
      duration_label: "3 Months",
    },
    completed_at: "2026-12-21T19:00:00+00:00",
    refunded_at: null,
    created_at: "2026-12-21T19:00:00+00:00",
  },
];

describe("VpnView Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders clean plan list rows linking to dedicated detail pages and supports brand filters", async () => {
    const user = userEvent.setup();
    render(<VpnView initialPlans={MOCK_PLANS} initialOrders={MOCK_ORDERS} />);

    expect(
      screen.getByRole("heading", { level: 1, name: "VPN Subscriptions" })
    ).toBeInTheDocument();

    const pureRow = screen.getByTestId("vpn-plan-row-purevpn-3-months-provider");
    expect(pureRow).toHaveAttribute("href", "/vpn/purevpn-3-months-provider");
    expect(screen.getByText("PureVPN 3 Months")).toBeInTheDocument();
    expect(screen.getByText("Surfshark 1 Month")).toBeInTheDocument();
    expect(screen.getByText("ExpressVPN 1 Month")).toBeInTheDocument();
    expect(screen.getByText(/out of stock/i)).toBeInTheDocument();

    // Descriptions and inline Buy Plan buttons are moved to the details page
    expect(
      screen.queryByRole("button", { name: "Buy Plan" })
    ).not.toBeInTheDocument();

    // Filter by PureVPN brand
    await user.click(screen.getByRole("button", { name: "PureVPN" }));
    expect(screen.getByText("PureVPN 3 Months")).toBeInTheDocument();
    expect(screen.queryByText("Surfshark 1 Month")).not.toBeInTheDocument();
  });

  it("reveals stock credentials and email delivery confirmation via audited reveal endpoint", async () => {
    const user = userEvent.setup();
    const revealSpy = vi
      .spyOn(vpnApi, "revealVpnDeliverables")
      .mockResolvedValueOnce({
        reference: "VPN-A1B2C3D4E5F6",
        status: "active",
        deliverables: {
          delivery_method: "credentials",
          username: "surf_user@example.com",
          password: "DummyPassword123!",
          activation_code: "ACT-998877",
        },
        reveal_count: 1,
      })
      .mockResolvedValueOnce({
        reference: "VPN-X9Y8Z7W6V5U4",
        status: "active",
        deliverables: {
          delivery_method: "email",
          email: "buyer@example.com",
        },
        reveal_count: 1,
      });

    render(
      <VpnView
        initialTab="orders"
        initialPlans={MOCK_PLANS}
        initialOrders={MOCK_ORDERS}
      />
    );

    // 1. Open Stock Order and reveal credentials
    await user.click(screen.getByText("Surfshark 1 Month"));
    expect(screen.getByTestId("vpn-order-reveal-modal")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /reveal credentials/i })
    );

    expect(
      await screen.findByTestId("vpn-revealed-credentials")
    ).toBeInTheDocument();
    expect(screen.getByText("surf_user@example.com")).toBeInTheDocument();
    expect(screen.getByText("ACT-998877")).toBeInTheDocument();
    expect(revealSpy).toHaveBeenCalledWith("VPN-A1B2C3D4E5F6");

    await user.click(screen.getByRole("button", { name: "Done" }));

    // 2. Open Provider Order and view email delivery details
    await user.click(screen.getByText("PureVPN 3 Months"));
    await user.click(
      screen.getByRole("button", { name: /view delivery details/i })
    );

    expect(await screen.findByTestId("vpn-revealed-email")).toBeInTheDocument();
    expect(
      screen.getByText(/your vpn login credentials were sent to/i)
    ).toBeInTheDocument();
    expect(revealSpy).toHaveBeenCalledWith("VPN-X9Y8Z7W6V5U4");
  });
});
