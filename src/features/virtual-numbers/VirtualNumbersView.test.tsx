import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { ApiClientError } from "@/lib/api/client";
import { VirtualNumbersView } from "./VirtualNumbersView";
import * as smsApi from "./api";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
  }),
}));

vi.mock("./api", async () => {
  const actual = await vi.importActual<typeof smsApi>("./api");
  return {
    ...actual,
    getSmsServices: vi.fn(),
    getSmsCountries: vi.fn(),
    getSmsOffers: vi.fn(),
    getSmsOperators: vi.fn(),
    purchaseSmsActivation: vi.fn(),
  };
});

vi.mock("@/components/ui/sonner", () => ({
  showToast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

describe("VirtualNumbersView", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads catalog, shows live NGN offer price, and purchases a virtual number", async () => {
    const user = userEvent.setup();
    vi.mocked(smsApi.getSmsServices).mockResolvedValueOnce([
      { code: "wa", name: "WhatsApp" },
      { code: "tg", name: "Telegram" },
    ]);
    vi.mocked(smsApi.getSmsCountries).mockResolvedValueOnce([
      { id: 6, name: "Indonesia", visible: true, retry: true },
    ]);
    vi.mocked(smsApi.getSmsOffers).mockResolvedValueOnce({
      wa: {
        "6": {
          service_code: "wa",
          country_id: 6,
          available_count: 1420,
          amount_kobo: 46500,
          amount_ngn: 465,
          formatted_price: "₦465.00",
          currency: "NGN",
          pricing_meta: { fx_rate: 1429, markup_percent: 30 },
        },
      },
    });
    vi.mocked(smsApi.getSmsOperators).mockResolvedValueOnce([
      { code: "any", name: "Any Operator" },
    ]);
    vi.mocked(smsApi.purchaseSmsActivation).mockResolvedValueOnce({
      id: "01m8b9zv5x4gzapcwtss4cpkhw",
      reference: "SMS-A1B2C3D4E5",
      service_code: "wa",
      service_name: "WhatsApp",
      country_id: 6,
      country_name: "Indonesia",
      country_phone_code: "62",
      operator: "any",
      phone_number: "6281234567890",
      sms_code: null,
      sms_text: null,
      amount: 46500,
      amount_formatted: "₦465.00",
      currency: "NGN",
      status: "waiting_sms",
      status_label: "Waiting SMS",
      can_resend_sms: true,
      expires_at: new Date(Date.now() + 900000).toISOString(),
      received_at: null,
      cancelled_at: null,
      completed_at: null,
      refunded_at: null,
      created_at: new Date().toISOString(),
    });

    render(<VirtualNumbersView />);

    const waBtn = await screen.findByRole("option", { name: /whatsapp/i });
    await user.click(waBtn);

    const countryBtn = await screen.findByRole("option", { name: /indonesia/i });
    await user.click(countryBtn);

    await waitFor(() => {
      expect(screen.getByTestId("summary-price")).toHaveTextContent("₦465.00");
    });

    await user.click(screen.getByRole("button", { name: /get virtual number/i }));

    expect(await screen.findByTestId("active-sms-terminal")).toBeInTheDocument();
    expect(screen.getByTestId("activation-phone-number")).toHaveTextContent(
      "6281234567890"
    );
  });

  it("renders 503 maintenance card using backend message when service is disabled", async () => {
    vi.mocked(smsApi.getSmsServices).mockRejectedValueOnce(
      new ApiClientError(
        "Virtual Numbers is temporarily disabled for provider maintenance.",
        503,
        "service_unavailable"
      )
    );
    vi.mocked(smsApi.getSmsCountries).mockResolvedValueOnce([]);

    render(<VirtualNumbersView />);

    const card = await screen.findByTestId("sms-maintenance-card");
    expect(card).toHaveTextContent(
      /virtual numbers is temporarily disabled for provider maintenance/i
    );
  });

  it("handles non-array operators response gracefully without crashing", async () => {
    const user = userEvent.setup();
    vi.mocked(smsApi.getSmsServices).mockResolvedValueOnce([
      { code: "wa", name: "WhatsApp" },
    ]);
    vi.mocked(smsApi.getSmsCountries).mockResolvedValueOnce([
      { id: 6, name: "Indonesia", visible: true, retry: true },
    ]);
    vi.mocked(smsApi.getSmsOffers).mockResolvedValueOnce({
      wa: {
        "6": {
          service_code: "wa",
          country_id: 6,
          available_count: 50,
          amount_kobo: 46500,
          amount_ngn: 465,
          formatted_price: "₦465.00",
          currency: "NGN",
          pricing_meta: { fx_rate: 1429, markup_percent: 30 },
        },
      },
    });
    // Simulate unexpected non-array return from operators
    vi.mocked(smsApi.getSmsOperators).mockResolvedValueOnce(
      { any: "Any Operator" } as unknown as smsApi.SmsOperator[]
    );

    render(<VirtualNumbersView />);

    await user.click(await screen.findByRole("option", { name: /whatsapp/i }));
    await user.click(await screen.findByRole("option", { name: /indonesia/i }));

    await waitFor(() => {
      expect(screen.getByTestId("summary-price")).toHaveTextContent("₦465.00");
    });
    expect(screen.getByLabelText(/preferred operator/i)).toBeInTheDocument();
  });
});
