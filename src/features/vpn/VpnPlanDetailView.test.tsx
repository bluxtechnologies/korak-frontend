import * as React from "react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { VpnPlanDetailView } from "./VpnPlanDetailView";
import * as vpnApi from "./api";
import { ApiClientError } from "@/lib/api/client";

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

vi.mock("@/lib/api/customer", () => ({
  customerApi: {
    getWallet: vi.fn().mockResolvedValue({
      id: "wal_1",
      currency: "NGN",
      balance: 2500000,
      updated_at: "2026-12-21T20:00:00Z",
    }),
  },
}));

vi.mock("@/components/ui/sonner", () => ({
  showToast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

const PROVIDER_PLAN: vpnApi.VpnPlan = {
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
};

const STOCK_PLAN: vpnApi.VpnPlan = {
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
  features: ["Encrypted credentials"],
  in_stock: true,
  available_stock: 12,
  is_active: true,
};

const OUT_OF_STOCK_PLAN: vpnApi.VpnPlan = {
  ...STOCK_PLAN,
  id: "01JMCZ88E11R33E893P14D9X2D",
  name: "ExpressVPN 1 Month",
  slug: "expressvpn-1-month-stock",
  brand: "expressvpn",
  in_stock: false,
  available_stock: 0,
};

describe("VpnPlanDetailView Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vpnApi.clearVpnPlansCache();
  });

  it("opens purchase modal for provider plan, accepts optional email, submits, and opens reveal modal", async () => {
    const user = userEvent.setup();
    vi.spyOn(vpnApi, "getVpnPlanBySlug").mockResolvedValue(PROVIDER_PLAN);
    const purchaseSpy = vi.spyOn(vpnApi, "purchaseVpn").mockResolvedValueOnce({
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
        id: PROVIDER_PLAN.id,
        name: PROVIDER_PLAN.name,
        slug: PROVIDER_PLAN.slug,
        brand: PROVIDER_PLAN.brand,
        duration_label: PROVIDER_PLAN.duration_label,
      },
      completed_at: "2026-12-21T20:00:00+00:00",
      refunded_at: null,
      created_at: "2026-12-21T20:00:00+00:00",
    });

    vi.spyOn(vpnApi, "revealVpnDeliverables").mockResolvedValueOnce({
      reference: "VPN-X9Y8Z7W6V5U4",
      status: "active",
      deliverables: {
        delivery_method: "email",
        email: "buyer@example.com",
      },
      reveal_count: 1,
    });

    render(
      <VpnPlanDetailView
        slug={PROVIDER_PLAN.slug}
        initialPlan={PROVIDER_PLAN}
      />
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Plan Details" })
    ).toBeInTheDocument();
    expect(screen.getByText("PureVPN 3 Months")).toBeInTheDocument();
    expect(screen.getByText("Multi-device support")).toBeInTheDocument();

    // Checkout form should NOT be rendered inline on the page before opening modal
    expect(screen.queryByLabelText(/delivery email/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Buy Plan" }));
    expect(screen.getByTestId("vpn-purchase-modal")).toBeInTheDocument();

    const emailInput = screen.getByLabelText(/delivery email/i);
    await user.type(emailInput, "buyer@example.com");

    await user.click(screen.getByRole("button", { name: /pay ₦8,500\.00/i }));

    await waitFor(() => {
      expect(purchaseSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          plan_id: PROVIDER_PLAN.id,
          email: "buyer@example.com",
        })
      );
    });

    expect(
      await screen.findByTestId("vpn-order-reveal-modal")
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /view delivery details/i })
    );
    expect(await screen.findByTestId("vpn-revealed-email")).toBeInTheDocument();
  });

  it("omits delivery email input for stock plans in modal and handles insufficient_balance with Fund Wallet link", async () => {
    const user = userEvent.setup();
    vi.spyOn(vpnApi, "purchaseVpn").mockRejectedValueOnce(
      new ApiClientError("Insufficient balance", 422, "insufficient_balance")
    );

    render(
      <VpnPlanDetailView slug={STOCK_PLAN.slug} initialPlan={STOCK_PLAN} />
    );

    await user.click(screen.getByRole("button", { name: "Buy Plan" }));
    expect(screen.getByTestId("vpn-purchase-modal")).toBeInTheDocument();
    expect(screen.queryByLabelText(/delivery email/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /pay ₦7,500\.00/i }));

    expect(
      await screen.findByTestId("vpn-purchase-error")
    ).toHaveTextContent(/wallet balance is too low/i);
    expect(screen.getByRole("link", { name: /fund wallet/i })).toHaveAttribute(
      "href",
      "/wallet"
    );
  });

  it("disables primary button when plan is out of stock", async () => {
    render(
      <VpnPlanDetailView
        slug={OUT_OF_STOCK_PLAN.slug}
        initialPlan={OUT_OF_STOCK_PLAN}
      />
    );

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Out of Stock" })
      ).toBeDisabled();
    });
  });
});
