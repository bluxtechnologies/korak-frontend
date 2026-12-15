import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import VpnLogsPage, { metadata } from "./page";
import * as vpnApi from "@/features/vpn/api";

vi.mock("next/server", () => ({
  connection: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("@/features/vpn/api", async (importOriginal) => {
  const actual = await importOriginal<typeof vpnApi>();
  return {
    ...actual,
    getVpnNodes: vi.fn().mockResolvedValue(actual.VPN_SERVER_NODES),
    getActiveVpnSubscription: vi.fn().mockResolvedValue(actual.MOCK_ACTIVE_VPN_SUBSCRIPTION),
    getVpnSessionLogs: vi.fn().mockResolvedValue(actual.MOCK_VPN_SESSION_LOGS),
  };
});

describe("VpnLogsPage (Phase 4)", () => {
  it("defines correct page metadata", () => {
    expect(metadata.title).toBe("VPN Session Logs & Audit | Korak Digitals");
    expect(metadata.description).toContain("Review connection sessions");
  });

  it("renders VPN session logs view", async () => {
    const el = await VpnLogsPage();
    render(el);

    expect(screen.getByRole("heading", { level: 1, name: /Dedicated VPN Service/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Export Audit Logs/i })).toBeInTheDocument();
  });
});
