import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import VpnPage, { metadata } from "./page";
import * as vpnApi from "@/features/vpn/api";

vi.mock("next/server", () => ({
  connection: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("@/features/vpn/api", async (importOriginal) => {
  const actual = await importOriginal<typeof vpnApi>();
  return {
    ...actual,
    getVpnNodes: vi.fn(),
    getActiveVpnSubscription: vi.fn(),
    getVpnSessionLogs: vi.fn(),
  };
});

describe("VpnPage (Phase 4)", () => {
  afterEach(() => {
    vi.clearAllMocks();
    vi.unstubAllEnvs();
  });

  it("defines correct page metadata", () => {
    expect(metadata.title).toBe("Secure Dedicated VPN | Korak Digitals");
    expect(metadata.description).toContain("10 Gbps WireGuard & OpenVPN tunnels");
  });

  it("renders VPN page container and title when nodes load", async () => {
    vi.mocked(vpnApi.getVpnNodes).mockResolvedValue(vpnApi.VPN_SERVER_NODES);
    vi.mocked(vpnApi.getActiveVpnSubscription).mockResolvedValue(
      vpnApi.MOCK_ACTIVE_VPN_SUBSCRIPTION
    );
    vi.mocked(vpnApi.getVpnSessionLogs).mockResolvedValue(vpnApi.MOCK_VPN_SESSION_LOGS);

    const el = await VpnPage();
    render(el);

    expect(screen.getByRole("heading", { level: 1, name: /Dedicated VPN Service/i })).toBeInTheDocument();
    expect(screen.getByText(/London Dedicated Node #1/i)).toBeInTheDocument();
  });

  it("shows error state and never renders mock VPN nodes when API fails in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.mocked(vpnApi.getVpnNodes).mockRejectedValue(new Error("VPN service offline"));
    vi.mocked(vpnApi.getActiveVpnSubscription).mockRejectedValue(new Error("VPN service offline"));
    vi.mocked(vpnApi.getVpnSessionLogs).mockRejectedValue(new Error("VPN service offline"));

    const el = await VpnPage();
    render(el);

    await waitFor(() => {
      expect(screen.getByTestId("vpn-error-alert")).toBeInTheDocument();
    });
    expect(screen.queryByText(/London Dedicated Node #1/i)).not.toBeInTheDocument();
  });
});
