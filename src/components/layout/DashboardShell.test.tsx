import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  clearCachedVerifiedUser,
  DashboardShell,
  useAuthUser,
  useWallet,
} from "./DashboardShell";
import type { AuthUser } from "@/features/auth/api";
import type { Wallet } from "@/lib/api/types";

// Mock next/navigation
const mockPush = vi.fn();
const mockReplace = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
  usePathname: () => "/overview",
}));

// Mock auth API
vi.mock("@/features/auth/api", () => ({
  logout: vi.fn(),
  getMe: vi.fn(),
}));
import { getMe, logout } from "@/features/auth/api";
const mockLogout = vi.mocked(logout);
const mockGetMe = vi.mocked(getMe);

// Mock customer API for wallet
vi.mock("@/lib/api/customer", () => ({
  customerApi: {
    getWallet: vi.fn().mockResolvedValue({
      id: "w_test",
      balance: 10000,
      currency: "NGN",
      balance_formatted: "100.00",
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
    }),
  },
}));

// Mock sonner
vi.mock("sonner", () => ({
  toast: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
}));
import { toast } from "sonner";

const mockUser: AuthUser = {
  id: "u_456",
  name: "Amara Nwosu",
  email: "amara@example.com",
  username: "amara",
  email_verified_at: "2026-01-01T00:00:00Z",
  created_at: "2026-01-01T00:00:00Z",
};

const mockWallet: Wallet = {
  id: "w_123",
  balance: 10000, // ₦100.00
  currency: "NGN",
  balance_formatted: "100.00",
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

function TestConsumer() {
  const user = useAuthUser();
  const wallet = useWallet();
  return (
    <div>
      <div data-testid="consumer-user-name">{user.name}</div>
      <div data-testid="consumer-wallet-balance">{wallet.balanceFormatted}</div>
    </div>
  );
}

describe("DashboardShell (F11.2 & F11.3)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearCachedVerifiedUser();
  });

  it("renders child content and provides user through useAuthUser context", () => {
    render(
      <DashboardShell user={mockUser}>
        <TestConsumer />
      </DashboardShell>
    );

    expect(screen.getByTestId("consumer-user-name")).toHaveTextContent("Amara Nwosu");
    expect(screen.getAllByText("Amara Nwosu").length).toBeGreaterThanOrEqual(1);
  });

  it("renders live dynamic wallet balance through useWallet context", () => {
    render(
      <DashboardShell user={mockUser} initialWallet={mockWallet}>
        <TestConsumer />
      </DashboardShell>
    );

    expect(screen.getByTestId("consumer-wallet-balance")).toHaveTextContent("₦100.00");
  });

  it("throws error when useAuthUser is rendered outside DashboardShell", () => {
    // Suppress console.error in React for expected boundary failure
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<TestConsumer />)).toThrow(
      "useAuthUser must be used within a DashboardShell"
    );
    spy.mockRestore();
  });

  it("renders 4-destination bottom navigation inside DashboardShell", () => {
    render(
      <DashboardShell user={mockUser}>
        <div>Dashboard Content</div>
      </DashboardShell>
    );

    expect(screen.getByRole("navigation", { name: /mobile navigation/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^home$/i })).toHaveAttribute("href", "/overview");
    expect(screen.getByRole("link", { name: /^wallet$/i })).toHaveAttribute("href", "/wallet");
    expect(screen.getByRole("link", { name: /^transactions$/i })).toHaveAttribute("href", "/transactions");
    expect(screen.getByRole("link", { name: /^menu$/i })).toHaveAttribute("href", "/menu");
  });

  it("gates protected children when SSR user is null and renders children once client getMe() verifies session", async () => {
    let resolveMe!: (u: AuthUser) => void;
    mockGetMe.mockReturnValueOnce(
      new Promise<AuthUser>((resolve) => {
        resolveMe = resolve;
      })
    );

    render(
      <DashboardShell user={null}>
        <TestConsumer />
      </DashboardShell>
    );

    // Protected content must NOT render while session is unverified
    expect(screen.queryByTestId("consumer-user-name")).not.toBeInTheDocument();

    resolveMe(mockUser);

    await waitFor(() => {
      expect(screen.getByTestId("consumer-user-name")).toHaveTextContent(
        "Amara Nwosu"
      );
    });
  });

  it("redirects to /session-expired when SSR user is null and client getMe() returns 401", async () => {
    const { ApiClientError } = await import("@/lib/api/client");
    mockGetMe.mockRejectedValueOnce(
      new ApiClientError("Unauthenticated.", 401, "unauthenticated")
    );

    render(
      <DashboardShell user={null}>
        <TestConsumer />
      </DashboardShell>
    );

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith(
        "/session-expired?intended=%2Foverview"
      );
    });
    expect(screen.queryByTestId("consumer-user-name")).not.toBeInTheDocument();
  });

  it("keeps workspace loaded from verified session cache when SSR is null and background getMe() hits 429", async () => {
    const { ApiClientError } = await import("@/lib/api/client");

    // Seed verified session cache via an initial authenticated render
    const { unmount } = render(
      <DashboardShell user={mockUser}>
        <TestConsumer />
      </DashboardShell>
    );
    unmount();

    mockGetMe.mockRejectedValueOnce(
      new ApiClientError("Too many requests.", 429, "too_many_requests")
    );

    render(
      <DashboardShell user={null}>
        <TestConsumer />
      </DashboardShell>
    );

    expect(screen.getByTestId("consumer-user-name")).toHaveTextContent(
      "Amara Nwosu"
    );
    await waitFor(() => {
      expect(mockGetMe).toHaveBeenCalledTimes(1);
    });
    expect(
      screen.queryByTestId("session-verify-error")
    ).not.toBeInTheDocument();
  });
});
