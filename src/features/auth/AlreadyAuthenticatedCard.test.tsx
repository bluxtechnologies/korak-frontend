import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { AlreadyAuthenticatedCard } from "./AlreadyAuthenticatedCard";
import * as authApi from "./api";
import { showToast } from "@/components/ui/sonner";

const mockRefresh = vi.fn();
let mockIntendedParam: string | null = null;

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: mockRefresh,
  }),
  useSearchParams: () => ({
    get: (key: string) => (key === "intended" ? mockIntendedParam : null),
  }),
}));

vi.mock("./api", async () => {
  const actual = await vi.importActual<typeof authApi>("./api");
  return {
    ...actual,
    logout: vi.fn(),
  };
});

vi.mock("@/components/ui/sonner", () => ({
  showToast: {
    success: vi.fn(),
    info: vi.fn(),
    error: vi.fn(),
  },
}));

describe("AlreadyAuthenticatedCard", () => {
  const activeUser: authApi.AuthUser = {
    id: "usr_123",
    name: "Collins Obaseki",
    first_name: "Collins",
    last_name: "Obaseki",
    username: "collins",
    email: "collins@example.com",
    email_verified_at: "2026-11-20T10:00:00Z",
    created_at: "2026-11-20T10:00:00Z",
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockIntendedParam = null;
  });

  it("renders authenticated user details and links to /overview with Go to Dashboard", () => {
    render(<AlreadyAuthenticatedCard user={activeUser} />);

    expect(screen.getByText(/you are already authenticated/i)).toBeInTheDocument();
    expect(screen.getByText("Collins Obaseki")).toBeInTheDocument();
    expect(screen.getByText("collins@example.com")).toBeInTheDocument();

    const dashboardLink = screen.getByRole("link", { name: /go to dashboard/i });
    expect(dashboardLink).toHaveAttribute("href", "/overview");
  });

  it("always links to /overview with Go to Dashboard even if intended query param is present", () => {
    mockIntendedParam = "/wallet?tab=funding";
    render(<AlreadyAuthenticatedCard user={activeUser} />);

    const dashboardLink = screen.getByRole("link", { name: /go to dashboard/i });
    expect(dashboardLink).toHaveAttribute("href", "/overview");
  });

  it("ignores unsafe external intended redirect params and links to /overview", () => {
    mockIntendedParam = "https://evil.example/phish";
    render(<AlreadyAuthenticatedCard user={activeUser} />);

    const dashboardLink = screen.getByRole("link", { name: /go to dashboard/i });
    expect(dashboardLink).toHaveAttribute("href", "/overview");
  });

  it("calls logout and refreshes route when clicking Sign out to switch account", async () => {
    const user = userEvent.setup();
    vi.mocked(authApi.logout).mockResolvedValueOnce({ message: "Logged out" });
    const onSignedOut = vi.fn();

    render(<AlreadyAuthenticatedCard user={activeUser} onSignedOut={onSignedOut} />);

    await user.click(screen.getByRole("button", { name: /sign out to switch account/i }));

    await waitFor(() => {
      expect(authApi.logout).toHaveBeenCalledTimes(1);
      expect(showToast.success).toHaveBeenCalledWith(
        "Signed Out",
        expect.stringContaining("different account")
      );
      expect(onSignedOut).toHaveBeenCalledTimes(1);
      expect(mockRefresh).toHaveBeenCalledTimes(1);
    });
  });
});
