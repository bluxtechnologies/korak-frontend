import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { NetworkStatusMonitor } from "./NetworkStatusMonitor";
import { checkBackendHealth } from "@/lib/api/client";
import { showToast } from "@/components/ui/sonner";
import {
  clearApiEventListeners,
  emitConnectionLost,
  emitNetworkRecovered,
  emitNetworkSlow,
} from "@/lib/api/events";

let mockPathname = "/overview";

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
}));

vi.mock("@/lib/api/client", () => ({
  checkBackendHealth: vi.fn(),
}));

vi.mock("@/components/ui/sonner", () => ({
  showToast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
    dismiss: vi.fn(),
  },
}));

describe("NetworkStatusMonitor", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearApiEventListeners();
    mockPathname = "/overview";
    Object.defineProperty(navigator, "onLine", {
      value: true,
      configurable: true,
    });
  });

  afterEach(() => {
    clearApiEventListeners();
  });

  it("shows a non-blocking slow-connection alert on slow API events and auto-clears on recovery", async () => {
    const user = userEvent.setup();
    render(<NetworkStatusMonitor />);

    expect(screen.queryByTestId("slow-internet-bar")).not.toBeInTheDocument();

    act(() => {
      emitNetworkSlow({
        endpoint: "/api/v1/wallet",
        durationMs: 5200,
        source: "api",
      });
    });

    expect(screen.getByTestId("slow-internet-bar")).toBeInTheDocument();
    expect(screen.getByText("Slow connection detected")).toBeInTheDocument();

    act(() => {
      emitNetworkRecovered();
    });
    expect(screen.queryByTestId("slow-internet-bar")).not.toBeInTheDocument();

    act(() => {
      emitNetworkSlow({
        endpoint: "/api/v1/wallet",
        durationMs: 5500,
        source: "api",
      });
    });
    await user.click(
      screen.getByRole("button", { name: /dismiss slow internet notice/i })
    );
    expect(screen.queryByTestId("slow-internet-bar")).not.toBeInTheDocument();
  });

  it("renders a non-dismissible blocking overlay when offline without navigating away", async () => {
    const user = userEvent.setup();
    vi.mocked(checkBackendHealth).mockResolvedValueOnce({ status: "ok" });

    render(<NetworkStatusMonitor />);

    act(() => {
      window.dispatchEvent(new Event("offline"));
    });

    const overlay = screen.getByTestId("network-interrupted-overlay");
    expect(overlay).toBeInTheDocument();
    expect(overlay).toHaveAttribute("role", "alertdialog");
    expect(overlay).toHaveAttribute("aria-modal", "true");
    expect(screen.getByText("Connection interrupted")).toBeInTheDocument();

    // Backdrop click and Escape do not dismiss the alert
    await user.click(overlay);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByTestId("network-interrupted-overlay")).toBeInTheDocument();

    // Clicking Retry restores connection and removes the overlay
    await user.click(screen.getByRole("button", { name: /retry connection/i }));

    await waitFor(() => {
      expect(checkBackendHealth).toHaveBeenCalledWith({
        timeoutMs: 8000,
        skipNetworkMonitor: true,
      });
      expect(showToast.success).toHaveBeenCalledWith(
        "Connection restored",
        expect.any(String),
        expect.objectContaining({ id: "korak-network-restored" })
      );
      expect(
        screen.queryByTestId("network-interrupted-overlay")
      ).not.toBeInTheDocument();
    });
  });

  it("retains the blocking overlay with feedback when Retry fails", async () => {
    const user = userEvent.setup();
    vi.mocked(checkBackendHealth).mockRejectedValueOnce(new Error("timeout"));
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValueOnce(new Error("offline"));

    render(<NetworkStatusMonitor />);

    act(() => {
      emitConnectionLost({
        reason: "slow",
        endpoint: "/api/v1/bills/pay",
        fromPath: "/airtime",
      });
    });

    expect(screen.getByText("Connection timed out")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /retry connection/i }));

    expect(
      await screen.findByText(/connection is still too slow/i)
    ).toBeInTheDocument();
    expect(screen.getByTestId("network-interrupted-overlay")).toBeInTheDocument();
    fetchSpy.mockRestore();
  });

  it("does not render overlay when already on /connection-lost", () => {
    mockPathname = "/connection-lost";
    render(<NetworkStatusMonitor />);

    act(() => {
      window.dispatchEvent(new Event("offline"));
      emitConnectionLost({ reason: "slow", fromPath: "/connection-lost" });
    });

    expect(
      screen.queryByTestId("network-interrupted-overlay")
    ).not.toBeInTheDocument();
  });

  it("dismisses restored toast when going offline and skips toast while tab is hidden", async () => {
    vi.mocked(checkBackendHealth).mockResolvedValue({ status: "ok" });
    render(<NetworkStatusMonitor />);

    act(() => {
      window.dispatchEvent(new Event("offline"));
    });

    expect(showToast.dismiss).toHaveBeenCalledWith("korak-network-restored");

    Object.defineProperty(document, "visibilityState", {
      value: "hidden",
      configurable: true,
    });

    act(() => {
      window.dispatchEvent(new Event("online"));
    });

    await waitFor(() => {
      expect(
        screen.queryByTestId("network-interrupted-overlay")
      ).not.toBeInTheDocument();
    });
    expect(showToast.success).not.toHaveBeenCalled();

    Object.defineProperty(document, "visibilityState", {
      value: "visible",
      configurable: true,
    });
  });
});
