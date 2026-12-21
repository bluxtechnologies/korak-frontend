import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import {
  getVpnPlans,
  purchaseVpn,
  getVpnOrders,
  getVpnOrder,
  revealVpnDeliverables,
  formatVpnBrand,
  MOCK_ACTIVE_VPN_SUBSCRIPTION,
  getVpnNodes,
  getActiveVpnSubscription,
  purchaseVpnNode,
  getVpnSessionLogs,
  regenerateVpnKeys,
  buildWireguardConfig,
  type VpnPlan,
  type VpnOrder,
} from "./api";
import { api, apiClient } from "@/lib/api";

vi.mock("@/lib/api", () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
  },
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

const SAMPLE_PLANS: VpnPlan[] = [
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
];

const SAMPLE_ORDER: VpnOrder = {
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
};

describe("VPN Plans, Orders & Audited Reveal API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("fetches active VPN plans with optional brand query param", async () => {
    vi.mocked(apiClient.get).mockResolvedValueOnce({
      data: { data: SAMPLE_PLANS },
      status: 200,
      headers: new Headers(),
    });

    const plans = await getVpnPlans("purevpn");
    expect(apiClient.get).toHaveBeenCalledWith("/api/v1/vpn/plans", {
      params: { brand: "purevpn" },
    });
    expect(plans).toHaveLength(2);
    expect(plans[0].slug).toBe("purevpn-3-months-provider");
  });

  it("purchases a VPN plan with an Idempotency-Key header and body", async () => {
    vi.mocked(apiClient.post).mockResolvedValueOnce({
      data: { data: SAMPLE_ORDER },
      status: 201,
      headers: new Headers(),
    });

    const order = await purchaseVpn({
      plan_id: "01JMCZ88E11R33E893P14D9X1C",
      email: "customer@example.com",
      idempotency_key: "vpn-client-uuid-123",
    });

    expect(apiClient.post).toHaveBeenCalledWith(
      "/api/v1/vpn/orders",
      {
        plan_id: "01JMCZ88E11R33E893P14D9X1C",
        email: "customer@example.com",
        idempotency_key: "vpn-client-uuid-123",
      },
      {
        headers: {
          "Idempotency-Key": "vpn-client-uuid-123",
        },
      }
    );
    expect(order.reference).toBe("VPN-A1B2C3D4E5F6");
  });

  it("lists customer VPN orders and fetches single order detail", async () => {
    vi.mocked(apiClient.get)
      .mockResolvedValueOnce({
        data: { data: [SAMPLE_ORDER] },
        status: 200,
        headers: new Headers(),
      })
      .mockResolvedValueOnce({
        data: { data: SAMPLE_ORDER },
        status: 200,
        headers: new Headers(),
      });

    const listRes = await getVpnOrders(15, 1);
    expect(apiClient.get).toHaveBeenCalledWith("/api/v1/vpn/orders", {
      params: { per_page: 15, page: 1 },
    });
    expect(listRes.data).toHaveLength(1);

    const detail = await getVpnOrder("VPN-A1B2C3D4E5F6");
    expect(apiClient.get).toHaveBeenCalledWith(
      "/api/v1/vpn/orders/VPN-A1B2C3D4E5F6"
    );
    expect(detail.id).toBe(SAMPLE_ORDER.id);
  });

  it("reveals VPN deliverables via POST /api/v1/vpn/orders/{reference}/reveal", async () => {
    vi.mocked(apiClient.post).mockResolvedValueOnce({
      data: {
        data: {
          reference: "VPN-A1B2C3D4E5F6",
          status: "active",
          deliverables: {
            delivery_method: "credentials",
            username: "exp_user@example.com",
            password: "DummyPassword123!",
          },
          reveal_count: 1,
        },
      },
      status: 200,
      headers: new Headers(),
    });

    const revealed = await revealVpnDeliverables("VPN-A1B2C3D4E5F6");
    expect(apiClient.post).toHaveBeenCalledWith(
      "/api/v1/vpn/orders/VPN-A1B2C3D4E5F6/reveal"
    );
    expect(revealed.reveal_count).toBe(1);
    expect(revealed.deliverables.delivery_method).toBe("credentials");
  });

  it("formats known and custom VPN brand names cleanly", () => {
    expect(formatVpnBrand("purevpn")).toBe("PureVPN");
    expect(formatVpnBrand("surfshark")).toBe("Surfshark");
    expect(formatVpnBrand("expressvpn")).toBe("ExpressVPN");
    expect(formatVpnBrand("custom-brand")).toBe("Custom Brand");
  });
});

describe("Legacy VPN Utilities (backwards compatibility)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("NEXT_PUBLIC_USE_MOCKS", "true");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("generates a syntactically valid WireGuard configuration file", () => {
    const config = buildWireguardConfig(MOCK_ACTIVE_VPN_SUBSCRIPTION);
    expect(config).toContain("[Interface]");
    expect(config).toContain("[Peer]");
  });

  it("supports mock mode in dev for legacy helpers and rejects in production", async () => {
    const nodes = await getVpnNodes();
    expect(nodes.length).toBe(6);
    expect(await getActiveVpnSubscription()).not.toBeNull();
    expect((await getVpnSessionLogs()).length).toBeGreaterThan(0);
    expect(
      (await purchaseVpnNode({ node_id: "node_fra01", protocol: "wireguard", months: 1 })).status
    ).toBe("active");
    expect((await regenerateVpnKeys("sub_vpn_01")).client_private_key).toBeDefined();

    vi.stubEnv("NODE_ENV", "production");
    vi.mocked(api.get).mockRejectedValue(new Error("VPN backend unreachable"));
    await expect(getVpnNodes()).rejects.toThrow("VPN backend unreachable");
  });
});
