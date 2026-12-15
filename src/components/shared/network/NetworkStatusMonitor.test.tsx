import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { NetworkStatusMonitor } from "./NetworkStatusMonitor";
import {
  clearApiEventListeners,
  emitConnectionLost,
  emitNetworkRecovered,
  emitNetworkSlow,
} from "@/lib/api/events";

const mockPush = vi.fn();
let mockPathname = "/overview";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
  }),
  usePathname: () => mockPathname,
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

  it("shows a dismissible slow-internet notice on slow API events and auto-clears on recovery", async () => {
    const user = userEvent.setup();
    render(<NetworkStatusMonitor />);

    expect(screen.queryByTestId("slow-internet-bar")).not.toBeInTheDocument();

    act(() => {
      emitNetworkSlow({ endpoint: "/api/v1/wallet", durationMs: 5200, source: "api" });
    });

    expect(screen.getByTestId("slow-internet-bar")).toBeInTheDocument();
    expect(screen.getByText(/slow internet detected/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /check connection/i })).toHaveAttribute(
      "href",
      "/connection-lost?reason=slow&from=%2Foverview"
    );

    // Recovers automatically on fast response
    act(() => {
      emitNetworkRecovered();
    });
    expect(screen.queryByTestId("slow-internet-bar")).not.toBeInTheDocument();

    // Can also be dismissed manually
    act(() => {
      emitNetworkSlow({ endpoint: "/api/v1/wallet", durationMs: 5500, source: "api" });
    });
    await user.click(screen.getByRole("button", { name: /dismiss slow internet notice/i }));
    expect(screen.queryByTestId("slow-internet-bar")).not.toBeInTheDocument();
  });

  it("navigates to /connection-lost with offline reason when browser goes offline", () => {
    render(<NetworkStatusMonitor />);

    act(() => {
      window.dispatchEvent(new Event("offline"));
    });

    expect(mockPush).toHaveBeenCalledWith(
      expect.stringContaining("/connection-lost?reason=offline&from=")
    );
  });

  it("navigates to /connection-lost with slow reason when an API request times out", () => {
    render(<NetworkStatusMonitor />);

    act(() => {
      emitConnectionLost({
        reason: "slow",
        endpoint: "/api/v1/bills/pay",
        fromPath: "/airtime",
      });
    });

    expect(mockPush).toHaveBeenCalledWith(
      "/connection-lost?reason=slow&from=%2Fairtime"
    );
  });

  it("does not redirect when already on /connection-lost", () => {
    mockPathname = "/connection-lost";
    render(<NetworkStatusMonitor />);

    act(() => {
      window.dispatchEvent(new Event("offline"));
      emitConnectionLost({ reason: "slow", fromPath: "/connection-lost" });
    });

    expect(mockPush).not.toHaveBeenCalled();
  });
});
