import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { DataView } from "./DataView";
import * as overviewApi from "@/features/overview/api";
import * as dataApi from "./api";
import * as servicesApi from "@/features/services/api";

vi.mock("@/features/overview/api", async (importOriginal) => {
  const actual = await importOriginal<typeof overviewApi>();
  return {
    ...actual,
    getOverviewData: vi.fn(),
  };
});

vi.mock("@/features/services/api", async (importOriginal) => {
  const actual = await importOriginal<typeof servicesApi>();
  return {
    ...actual,
    fetchServiceStatus: vi.fn().mockResolvedValue(null),
  };
});

vi.mock("./api", async (importOriginal) => {
  const actual = await importOriginal<typeof dataApi>();
  return {
    ...actual,
    getSupportedDataNetworks: vi.fn().mockResolvedValue([]),
    getDataPlans: vi.fn().mockResolvedValue(actual.MOCK_DATA_PLANS),
  };
});

describe("DataView (F16)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the clean 2-column data purchase interface without bottom cards", async () => {
    vi.mocked(overviewApi.getOverviewData).mockResolvedValueOnce({
      ...overviewApi.MOCK_OVERVIEW_DATA,
      wallet: {
        ...overviewApi.MOCK_OVERVIEW_DATA.wallet,
        balance: 1200000, // ₦12,000
      },
    });

    render(<DataView />);

    expect(screen.getByTestId("data-view")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Back to Services" })
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Mobile Data/i })).toBeInTheDocument();
    expect(screen.getByText("Instant data bundles across all networks.")).toBeInTheDocument();
    expect(screen.getByTestId("data-purchase-card")).toBeInTheDocument();
    expect(screen.getByTestId("data-order-summary")).toBeInTheDocument();

    // Verify the bottom cards are removed
    expect(screen.queryByTestId("data-codes-card")).not.toBeInTheDocument();
    expect(screen.queryByTestId("recent-data-card")).not.toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("₦12,000.00")).toBeInTheDocument();
    });
  });

  it("renders ServiceUnavailable and hides purchase form when data service is offline", async () => {
    vi.mocked(overviewApi.getOverviewData).mockResolvedValueOnce(
      overviewApi.MOCK_OVERVIEW_DATA
    );
    vi.mocked(servicesApi.fetchServiceStatus).mockResolvedValueOnce({
      name: "Mobile Data Bundles",
      code: "data",
      category: "telecom",
      description: null,
      icon: "wifi",
      is_active: false,
      unavailable_headline: "Mobile Data Service Unavailable",
      maintenance_message: "Mobile data is currently undergoing scheduled maintenance.",
    });

    render(<DataView />);

    await waitFor(() => {
      expect(screen.getByTestId("service-unavailable")).toBeInTheDocument();
    });
    expect(
      screen.getByRole("heading", { name: "Mobile Data Service Unavailable" })
    ).toBeInTheDocument();
    expect(screen.queryByTestId("data-purchase-card")).not.toBeInTheDocument();
  });
});
