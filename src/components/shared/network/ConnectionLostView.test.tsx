import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { ConnectionLostView } from "./ConnectionLostView";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { checkBackendHealth } from "@/lib/api/client";
import { showToast } from "@/components/ui/sonner";

const mockReplace = vi.fn();
let mockParams: Record<string, string | null> = {};

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: mockReplace,
  }),
  useSearchParams: () => ({
    get: (key: string) => mockParams[key] ?? null,
  }),
}));

vi.mock("@/lib/api/client", () => ({
  checkBackendHealth: vi.fn(),
}));

vi.mock("@/components/ui/sonner", () => ({
  showToast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

function renderView(ui: React.ReactElement) {
  return render(
    <ThemeProvider defaultTheme="light" attribute="class">
      {ui}
    </ThemeProvider>
  );
}

describe("ConnectionLostView", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockParams = {};
    Object.defineProperty(navigator, "onLine", {
      value: true,
      configurable: true,
    });
  });

  it("renders Connection lost context by default and retries successfully back to ?from", async () => {
    const user = userEvent.setup();
    mockParams = { reason: "offline", from: "/wallet" };
    vi.mocked(checkBackendHealth).mockResolvedValueOnce({ status: "ok" });

    renderView(<ConnectionLostView />);

    expect(screen.getByRole("heading", { name: /connection lost/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /try again/i }));

    await waitFor(() => {
      expect(checkBackendHealth).toHaveBeenCalledWith({
        timeoutMs: 8000,
        skipNetworkMonitor: true,
      });
      expect(showToast.success).toHaveBeenCalledWith(
        "Connection Restored",
        expect.any(String)
      );
      expect(mockReplace).toHaveBeenCalledWith("/wallet");
    });
  });

  it("renders Slow internet detected context with Continue anyway link when reason=slow", () => {
    mockParams = { reason: "slow", from: "/airtime" };
    renderView(<ConnectionLostView />);

    expect(
      screen.getByRole("heading", { name: /slow internet detected/i })
    ).toBeInTheDocument();
    expect(screen.getByTestId("connection-status-badge")).toHaveTextContent(
      "Slow connection"
    );
    expect(screen.getByRole("link", { name: /continue anyway/i })).toHaveAttribute(
      "href",
      "/airtime"
    );
  });

  it("shows inline alert feedback when Retry fails while backend is still unreachable", async () => {
    const user = userEvent.setup();
    mockParams = { reason: "slow", from: "/overview" };
    vi.mocked(checkBackendHealth).mockRejectedValueOnce(new Error("timeout"));
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("offline"));

    renderView(<ConnectionLostView />);

    await user.click(screen.getByRole("button", { name: /try again/i }));

    expect(await screen.findByTestId("connection-retry-alert")).toBeInTheDocument();
    expect(mockReplace).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it("blocks open redirect in ?from and falls back to /overview", async () => {
    const user = userEvent.setup();
    mockParams = { reason: "offline", from: "https://evil.example" };
    vi.mocked(checkBackendHealth).mockResolvedValueOnce({ status: "ok" });

    renderView(<ConnectionLostView />);

    await user.click(screen.getByRole("button", { name: /try again/i }));

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith("/overview");
    });
  });

  it("automatically verifies and returns to ?from as soon as the browser fires the online event", async () => {
    mockParams = { reason: "offline", from: "/orders" };
    vi.mocked(checkBackendHealth).mockResolvedValueOnce({ status: "ok" });

    renderView(<ConnectionLostView />);
    act(() => {
      window.dispatchEvent(new Event("online"));
    });

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith("/orders");
    });
  });

  it("recovers via same-origin probe when internet is restored even if cross-origin backend health fails", async () => {
    const user = userEvent.setup();
    mockParams = { reason: "offline", from: "/wallet" };
    vi.mocked(checkBackendHealth).mockRejectedValueOnce(new Error("CORS blocked"));
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(null, { status: 200 })
    );

    renderView(<ConnectionLostView />);
    await user.click(screen.getByRole("button", { name: /try again/i }));

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith("/wallet");
    });
    fetchSpy.mockRestore();
  });
});
