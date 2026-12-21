import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { AirtimeView } from "./AirtimeView";
import * as overviewApi from "@/features/overview/api";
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

describe("AirtimeView (F16)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the redesigned airtime purchase page with form and order summary", async () => {
    vi.mocked(overviewApi.getOverviewData).mockResolvedValueOnce({
      ...overviewApi.MOCK_OVERVIEW_DATA,
      wallet: {
        ...overviewApi.MOCK_OVERVIEW_DATA.wallet,
        balance: 750000, // ₦7,500
      },
    });

    render(<AirtimeView />);

    expect(screen.getByTestId("airtime-view")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Back to Services" })
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Airtime" })).toBeInTheDocument();
    expect(screen.getByText("Instant airtime top-up across all networks.")).toBeInTheDocument();

    expect(screen.getByTestId("airtime-purchase-card")).toBeInTheDocument();
    expect(screen.getByTestId("airtime-order-summary")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("₦7,500.00")).toBeInTheDocument();
    });
  });

  it("renders ServiceUnavailable and hides purchase form when airtime service is offline", async () => {
    vi.mocked(overviewApi.getOverviewData).mockResolvedValueOnce(
      overviewApi.MOCK_OVERVIEW_DATA
    );
    vi.mocked(servicesApi.fetchServiceStatus).mockResolvedValueOnce({
      name: "Airtime VTU",
      code: "airtime",
      category: "telecom",
      description: null,
      icon: "smartphone",
      is_active: false,
      unavailable_headline: "Airtime Service Unavailable",
      maintenance_message: "Airtime recharge is currently undergoing scheduled maintenance.",
    });

    render(<AirtimeView />);

    await waitFor(() => {
      expect(screen.getByTestId("service-unavailable")).toBeInTheDocument();
    });
    expect(
      screen.getByRole("heading", { name: "Airtime Service Unavailable" })
    ).toBeInTheDocument();
    expect(screen.queryByTestId("airtime-purchase-card")).not.toBeInTheDocument();
  });
});
