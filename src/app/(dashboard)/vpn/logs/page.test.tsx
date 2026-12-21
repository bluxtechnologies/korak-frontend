import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import VpnLogsPage, { metadata } from "./page";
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
    getVpnPlans: vi.fn().mockResolvedValue([]),
    getVpnOrders: vi.fn().mockResolvedValue({
      data: [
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
      ],
    }),
  };
});

describe("VpnLogsPage", () => {
  it("defines correct page metadata", () => {
    expect(metadata.title).toBe("My VPN Orders | Korak Digitals");
    expect(metadata.description).toContain("encrypted credentials");
  });

  it("renders My Orders tab and customer VPN orders", async () => {
    render(<VpnLogsPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: "VPN Subscriptions" })
    ).toBeInTheDocument();
    expect(await screen.findByText("Surfshark 1 Month")).toBeInTheDocument();
    expect(screen.getByText("Tap to reveal")).toBeInTheDocument();
  });
});
