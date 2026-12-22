/**
 * Secure Dedicated VPN API service & models (Phase 4).
 * Adheres to docs/14-wallet-and-payments.md, docs/06-api-standards.md,
 * and docs/09-frontend-standards.md.
 */
import { api, apiClient } from "@/lib/api";
import { unwrapApiResponse } from "@/lib/api/errors";
import { isMockModeEnabled } from "@/lib/api/mock-mode";
import type { ApiResponse, PaginationMeta } from "@/lib/api/types";

// ==========================================
// VPN Plans, Orders & Audited Reveal API (korak-api v1)
// ==========================================

export type VpnFulfillmentType = "provider" | "stock";

export type VpnOrderStatus =
  | "pending"
  | "active"
  | "renewed"
  | "expired"
  | "failed"
  | "cancelled"
  | "refunded";

export interface VpnPlan {
  id: string;
  name: string;
  slug: string;
  brand: string;
  duration_label: string;
  duration_months: number | null;
  fulfillment_type: VpnFulfillmentType;
  price_kobo: number;
  price_ngn: string;
  description: string | null;
  features: string[];
  in_stock: boolean;
  available_stock: number | null;
  is_active: boolean;
}

export interface VpnOrder {
  id: string;
  reference: string;
  status: VpnOrderStatus;
  fulfillment_type: VpnFulfillmentType;
  delivery_email: string | null;
  amount_kobo: number;
  amount_ngn: string;
  refunded_amount_kobo: number;
  currency: string;
  has_deliverables: boolean;
  is_revealed: boolean;
  reveal_count: number;
  revealed_at: string | null;
  failure_reason: string | null;
  plan?: Pick<VpnPlan, "id" | "name" | "slug" | "brand" | "duration_label">;
  completed_at: string | null;
  refunded_at: string | null;
  created_at: string;
}

export interface VpnDeliverables {
  delivery_method: "credentials" | "email";
  email?: string;
  username?: string;
  password?: string;
  activation_code?: string;
  license_key?: string;
  notes?: string;
}

export interface VpnRevealResponse {
  reference: string;
  status: VpnOrderStatus | string;
  deliverables: VpnDeliverables;
  reveal_count: number;
}

export interface VpnOrdersListResponse {
  data: VpnOrder[];
  meta?: PaginationMeta;
}

export interface PurchaseVpnOrderPayload {
  plan_id: string;
  email?: string;
  idempotency_key?: string;
}

export function generateVpnIdempotencyKey(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return `vpn-${crypto.randomUUID()}`;
  }
  return `vpn-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

let cachedVpnPlans: VpnPlan[] | null = null;

/**
 * Returns a previously fetched VPN plan from the in-memory session cache
 * so navigating from /vpn to /vpn/[slug] renders immediately.
 */
export function getCachedVpnPlan(slugOrId: string): VpnPlan | null {
  if (!cachedVpnPlans) return null;
  const decoded = decodeURIComponent(slugOrId).trim().toLowerCase();
  return (
    cachedVpnPlans.find(
      (plan) =>
        plan.slug.toLowerCase() === decoded || plan.id.toLowerCase() === decoded
    ) ?? null
  );
}

export function clearVpnPlansCache(): void {
  cachedVpnPlans = null;
}

/**
 * List all active VPN plans (provider & encrypted stock).
 * GET /api/v1/vpn/plans
 */
export async function getVpnPlans(brand?: string): Promise<VpnPlan[]> {
  const { data } = await apiClient.get<{ data: VpnPlan[] }>("/api/v1/vpn/plans", {
    params: brand ? { brand } : undefined,
  });
  const list = Array.isArray(data?.data) ? data.data : [];
  if (!brand) {
    cachedVpnPlans = list;
  }
  return list;
}

/**
 * Resolve a single VPN plan by slug or ID via GET /api/v1/vpn/plans.
 */
export async function getVpnPlanBySlug(
  slugOrId: string,
  options?: { forceRefresh?: boolean }
): Promise<VpnPlan | null> {
  if (!options?.forceRefresh) {
    const cached = getCachedVpnPlan(slugOrId);
    if (cached) return cached;
  }
  const plans = await getVpnPlans();
  const decoded = decodeURIComponent(slugOrId).trim().toLowerCase();
  return (
    plans.find(
      (plan) =>
        plan.slug.toLowerCase() === decoded || plan.id.toLowerCase() === decoded
    ) ?? null
  );
}

/**
 * Purchase a VPN plan (debits NGN wallet).
 * POST /api/v1/vpn/orders
 */
export async function purchaseVpn(
  payload: PurchaseVpnOrderPayload
): Promise<VpnOrder> {
  const idempotencyKey = payload.idempotency_key || generateVpnIdempotencyKey();
  const body: PurchaseVpnOrderPayload = {
    plan_id: payload.plan_id,
    idempotency_key: idempotencyKey,
    ...(payload.email?.trim() ? { email: payload.email.trim() } : {}),
  };

  const { data } = await apiClient.post<{ data: VpnOrder }>(
    "/api/v1/vpn/orders",
    body,
    {
      headers: {
        "Idempotency-Key": idempotencyKey,
      },
    }
  );
  return data.data;
}

/**
 * List authenticated customer's VPN orders (deliverables always omitted/masked).
 * GET /api/v1/vpn/orders
 */
export async function getVpnOrders(
  perPage = 15,
  page = 1
): Promise<VpnOrdersListResponse> {
  const { data } = await apiClient.get<VpnOrdersListResponse>(
    "/api/v1/vpn/orders",
    {
      params: { per_page: perPage, page },
    }
  );
  return {
    data: Array.isArray(data?.data) ? data.data : [],
    meta: data?.meta,
  };
}

/**
 * Fetch a single VPN order by reference (deliverables always omitted/masked).
 * GET /api/v1/vpn/orders/{reference}
 */
export async function getVpnOrder(reference: string): Promise<VpnOrder> {
  const { data } = await apiClient.get<{ data: VpnOrder }>(
    `/api/v1/vpn/orders/${encodeURIComponent(reference)}`
  );
  return data.data;
}

/**
 * Explicitly reveal decrypted credentials or email delivery confirmation
 * and log an audit trail on the backend.
 * POST /api/v1/vpn/orders/{reference}/reveal
 */
export async function revealVpnDeliverables(
  reference: string
): Promise<VpnRevealResponse> {
  const { data } = await apiClient.post<{ data: VpnRevealResponse }>(
    `/api/v1/vpn/orders/${encodeURIComponent(reference)}/reveal`
  );
  return data.data;
}

export function formatVpnBrand(brand: string): string {
  const normalized = brand.trim().toLowerCase();
  const brandMap: Record<string, string> = {
    purevpn: "PureVPN",
    expressvpn: "ExpressVPN",
    surfshark: "Surfshark",
    nordvpn: "NordVPN",
    cyberghost: "CyberGhost",
    protonvpn: "Proton VPN",
    mullvad: "Mullvad",
    pia: "PIA VPN",
    windscribe: "Windscribe",
  };
  if (brandMap[normalized]) {
    return brandMap[normalized];
  }
  return brand
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export interface VpnServerNode {
  id: string;
  name: string;
  country: string;
  country_code: string;
  flag: string;
  city: string;
  endpoint: string;
  egress_ip: string;
  port: number;
  ping_ms: number;
  bandwidth_gbps: number;
  status: "online" | "maintenance" | "full";
  protocols: ("wireguard" | "openvpn")[];
}

export interface VpnSubscription {
  id: string;
  reference: string;
  node: VpnServerNode;
  protocol: "wireguard" | "openvpn";
  status: "active" | "expired" | "suspended";
  dedicated_ip: string;
  client_ip: string;
  client_private_key: string;
  client_public_key: string;
  server_public_key: string;
  preshared_key?: string;
  created_at: string;
  expires_at: string;
  months: number;
  price: number; // in Naira major units
  bytes_transferred: number; // e.g. 15247190000 bytes (~15.2 GB)
}

export interface VpnSessionLog {
  id: string;
  session_id: string;
  node_name: string;
  server_endpoint: string;
  egress_ip: string;
  protocol: "wireguard" | "openvpn";
  connected_at: string;
  disconnected_at?: string;
  duration_minutes: number;
  bytes_sent: number;
  bytes_received: number;
  status: "active" | "completed" | "terminated";
}

export interface PurchaseVpnPayload {
  node_id: string;
  protocol: "wireguard" | "openvpn";
  months: number;
  pin?: string;
  idempotency_key?: string;
}

export const VPN_SERVER_NODES: VpnServerNode[] = [
  {
    id: "node_lon01",
    name: "London Dedicated Node #1",
    country: "United Kingdom",
    country_code: "GB",
    flag: "🇬🇧",
    city: "London",
    endpoint: "lon01.korakvpn.net:51820",
    egress_ip: "185.220.101.42",
    port: 51820,
    ping_ms: 24,
    bandwidth_gbps: 10,
    status: "online",
    protocols: ["wireguard", "openvpn"],
  },
  {
    id: "node_fra01",
    name: "Frankfurt Core Node",
    country: "Germany",
    country_code: "DE",
    flag: "🇩🇪",
    city: "Frankfurt",
    endpoint: "fra01.korakvpn.net:51820",
    egress_ip: "194.36.191.12",
    port: 51820,
    ping_ms: 28,
    bandwidth_gbps: 10,
    status: "online",
    protocols: ["wireguard", "openvpn"],
  },
  {
    id: "node_ams01",
    name: "Amsterdam High-Bandwidth Node",
    country: "Netherlands",
    country_code: "NL",
    flag: "🇳🇱",
    city: "Amsterdam",
    endpoint: "ams01.korakvpn.net:51820",
    egress_ip: "185.193.125.10",
    port: 51820,
    ping_ms: 26,
    bandwidth_gbps: 10,
    status: "online",
    protocols: ["wireguard", "openvpn"],
  },
  {
    id: "node_nyc01",
    name: "New York Transatlantic Node",
    country: "United States",
    country_code: "US",
    flag: "🇺🇸",
    city: "New York",
    endpoint: "nyc01.korakvpn.net:51820",
    egress_ip: "198.51.100.88",
    port: 51820,
    ping_ms: 82,
    bandwidth_gbps: 10,
    status: "online",
    protocols: ["wireguard", "openvpn"],
  },
  {
    id: "node_sin01",
    name: "Singapore Pacific Gateway",
    country: "Singapore",
    country_code: "SG",
    flag: "🇸🇬",
    city: "Singapore",
    endpoint: "sin01.korakvpn.net:51820",
    egress_ip: "103.253.144.33",
    port: 51820,
    ping_ms: 145,
    bandwidth_gbps: 10,
    status: "online",
    protocols: ["wireguard", "openvpn"],
  },
  {
    id: "node_tyo01",
    name: "Tokyo Ultra-Fast Node",
    country: "Japan",
    country_code: "JP",
    flag: "🇯🇵",
    city: "Tokyo",
    endpoint: "tyo01.korakvpn.net:51820",
    egress_ip: "133.242.180.50",
    port: 51820,
    ping_ms: 160,
    bandwidth_gbps: 10,
    status: "online",
    protocols: ["wireguard"],
  },
];

export const MOCK_ACTIVE_VPN_SUBSCRIPTION: VpnSubscription = {
  id: "sub_vpn_01",
  reference: "VPN-84920110",
  node: VPN_SERVER_NODES[0], // London
  protocol: "wireguard",
  status: "active",
  dedicated_ip: "185.220.101.42",
  client_ip: "10.8.0.2/24",
  client_private_key: "yAnxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx0=",
  client_public_key: "K8Jxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx4=",
  server_public_key: "X9zQ7xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxY=",
  created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
  expires_at: new Date(Date.now() + 25 * 86400000).toISOString(),
  months: 1,
  price: 3500,
  bytes_transferred: 15247190000, // 15.2 GB
};

export const MOCK_VPN_SESSION_LOGS: VpnSessionLog[] = [
  {
    id: "log_01",
    session_id: "sess_90214",
    node_name: "London Dedicated Node #1",
    server_endpoint: "lon01.korakvpn.net:51820",
    egress_ip: "185.220.101.42",
    protocol: "wireguard",
    connected_at: new Date(Date.now() - 3600000 * 2).toISOString(),
    status: "active",
    duration_minutes: 120,
    bytes_sent: 1240000000,
    bytes_received: 4890000000,
  },
  {
    id: "log_02",
    session_id: "sess_90188",
    node_name: "London Dedicated Node #1",
    server_endpoint: "lon01.korakvpn.net:51820",
    egress_ip: "185.220.101.42",
    protocol: "wireguard",
    connected_at: new Date(Date.now() - 86400000).toISOString(),
    disconnected_at: new Date(Date.now() - 86400000 + 14400000).toISOString(),
    duration_minutes: 240,
    bytes_sent: 2100000000,
    bytes_received: 7500000000,
    status: "completed",
  },
  {
    id: "log_03",
    session_id: "sess_90112",
    node_name: "Frankfurt Core Node",
    server_endpoint: "fra01.korakvpn.net:51820",
    egress_ip: "194.36.191.12",
    protocol: "wireguard",
    connected_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    disconnected_at: new Date(Date.now() - 2 * 86400000 + 7200000).toISOString(),
    duration_minutes: 120,
    bytes_sent: 980000000,
    bytes_received: 3200000000,
    status: "completed",
  },
];

export async function getVpnNodes(): Promise<VpnServerNode[]> {
  try {
    const raw = await api.get<ApiResponse<VpnServerNode[]>>("/api/v1/vpn/nodes");
    const result = unwrapApiResponse(raw);
    if (!result) throw new Error("No data returned");
    return result;
  } catch (err) {
    if (!isMockModeEnabled()) throw err;
    return VPN_SERVER_NODES;
  }
}

export async function getActiveVpnSubscription(): Promise<VpnSubscription | null> {
  try {
    const raw = await api.get<ApiResponse<VpnSubscription>>("/api/v1/vpn/subscription");
    const result = unwrapApiResponse(raw);
    if (!result) throw new Error("No data returned");
    return result;
  } catch (err) {
    if (!isMockModeEnabled()) throw err;
    return MOCK_ACTIVE_VPN_SUBSCRIPTION;
  }
}

export async function purchaseVpnNode(payload: PurchaseVpnPayload): Promise<VpnSubscription> {
  try {
    const raw = await api.post<ApiResponse<VpnSubscription>>("/api/v1/vpn/purchase", payload);
    const result = unwrapApiResponse(raw);
    if (!result) throw new Error("No data returned");
    return result;
  } catch (err) {
    if (!isMockModeEnabled()) throw err;
    const node = VPN_SERVER_NODES.find((n) => n.id === payload.node_id) || VPN_SERVER_NODES[0];
    const newSubscription: VpnSubscription = {
      id: `sub_${Date.now()}`,
      reference: `VPN-${Date.now().toString().slice(-8)}`,
      node,
      protocol: payload.protocol,
      status: "active",
      dedicated_ip: node.egress_ip,
      client_ip: "10.8.0.2/24",
      client_private_key: "yAnxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx0=",
      client_public_key: "K8Jxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx4=",
      server_public_key: "X9zQ7xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxY=",
      created_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + payload.months * 30 * 86400000).toISOString(),
      months: payload.months,
      price: payload.months * 3500,
      bytes_transferred: 0,
    };
    return newSubscription;
  }
}

export async function getVpnSessionLogs(): Promise<VpnSessionLog[]> {
  try {
    const raw = await api.get<ApiResponse<VpnSessionLog[]>>("/api/v1/vpn/logs");
    const result = unwrapApiResponse(raw);
    if (!result) throw new Error("No data returned");
    return result;
  } catch (err) {
    if (!isMockModeEnabled()) throw err;
    return MOCK_VPN_SESSION_LOGS;
  }
}

export async function regenerateVpnKeys(subscriptionId: string): Promise<VpnSubscription> {
  try {
    const raw = await api.post<ApiResponse<VpnSubscription>>(`/api/v1/vpn/${subscriptionId}/regenerate-keys`);
    const result = unwrapApiResponse(raw);
    if (!result) throw new Error("No data returned");
    return result;
  } catch (err) {
    if (!isMockModeEnabled()) throw err;
    return {
      ...MOCK_ACTIVE_VPN_SUBSCRIPTION,
      client_private_key: `new_${Math.random().toString(36).substring(2)}xxx=`,
      client_public_key: `pub_${Math.random().toString(36).substring(2)}xxx=`,
    };
  }
}

/**
 * Builds standard WireGuard .conf file content string
 */
export function buildWireguardConfig(sub: VpnSubscription): string {
  return `[Interface]
# Private client key generated by Korak Digitals Tunnel Gateway
PrivateKey = ${sub.client_private_key}
Address = ${sub.client_ip}
DNS = 1.1.1.1, 1.0.0.1

[Peer]
# Dedicated Node: ${sub.node.name} (${sub.node.city}, ${sub.node.country})
PublicKey = ${sub.server_public_key}
Endpoint = ${sub.node.endpoint}
AllowedIPs = 0.0.0.0/0, ::/0
PersistentKeepalive = 25
`;
}
