import { render, screen, waitFor, within } from "@testing-library/react";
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

  it("ranks platforms and countries by popularity, supports search inside selects, and purchases a virtual number", async () => {
    const user = userEvent.setup();
    vi.mocked(smsApi.getSmsServices).mockResolvedValueOnce([
      { code: "zz", name: "ZetaApp" },
      { code: "tg", name: "Telegram" },
      { code: "wa", name: "WhatsApp" },
    ]);
    vi.mocked(smsApi.getSmsCountries).mockResolvedValueOnce([
      { id: 99, name: "Albania", visible: true, retry: true },
      { id: 6, name: "Indonesia", visible: true, retry: true },
      { id: 19, name: "Nigeria", visible: true, retry: true },
    ]);
    vi.mocked(smsApi.getSmsOffers).mockResolvedValue({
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

    // Open Platform Select
    const serviceTrigger = await screen.findByRole("combobox", {
      name: /platform \/ service/i,
    });
    await user.click(serviceTrigger);

    // Popular WhatsApp should appear before ZetaApp
    const serviceListbox = screen.getByRole("listbox");
    const serviceOptions = within(serviceListbox).getAllByRole("option");
    expect(serviceOptions[0]).toHaveTextContent("WhatsApp");

    // Search inside Platform select
    await user.type(
      screen.getByPlaceholderText(/search platforms/i),
      "whats"
    );
    await user.click(screen.getByRole("option", { name: /whatsapp/i }));

    // Open Country Select
    const countryTrigger = screen.getByRole("combobox", {
      name: /country/i,
    });
    await user.click(countryTrigger);

    // Popular Nigeria / Indonesia should appear before Albania
    const countryListbox = screen.getByRole("listbox");
    const countryOptions = within(countryListbox).getAllByRole("option");
    expect(countryOptions[0]).toHaveTextContent("Nigeria");

    // Search inside Country select & select Indonesia
    await user.type(
      screen.getByPlaceholderText(/search countries/i),
      "indo"
    );
    await user.click(screen.getByRole("option", { name: /indonesia/i }));

    await waitFor(() => {
      expect(screen.getByTestId("summary-price")).toHaveTextContent("₦465.00");
    });

    // Available Stock row is intentionally omitted
    expect(screen.queryByText(/available stock/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/1,420 available/i)).not.toBeInTheDocument();

    // Brand and country SVG icons render inside the triggers
    expect(serviceTrigger.querySelector("svg")).not.toBeNull();
    expect(countryTrigger.querySelector("svg")).not.toBeNull();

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
    vi.mocked(smsApi.getSmsOffers).mockResolvedValue({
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
    vi.mocked(smsApi.getSmsOperators).mockResolvedValueOnce(
      { any: "Any Operator" } as unknown as smsApi.SmsOperator[]
    );

    render(<VirtualNumbersView />);

    await user.click(
      await screen.findByRole("combobox", { name: /platform \/ service/i })
    );
    await user.click(screen.getByRole("option", { name: /whatsapp/i }));

    await user.click(screen.getByRole("combobox", { name: /country/i }));
    await user.click(screen.getByRole("option", { name: /indonesia/i }));

    await waitFor(() => {
      expect(screen.getByTestId("summary-price")).toHaveTextContent("₦465.00");
    });
    expect(screen.getByLabelText(/operator/i)).toBeInTheDocument();
  });

  it("displays exact backend 502 message instead of generic fallback and omits operator when Any Operator", async () => {
    const user = userEvent.setup();
    vi.mocked(smsApi.getSmsServices).mockResolvedValueOnce([
      { code: "wa", name: "WhatsApp" },
    ]);
    vi.mocked(smsApi.getSmsCountries).mockResolvedValueOnce([
      { id: 6, name: "Indonesia", visible: true, retry: true },
    ]);
    vi.mocked(smsApi.getSmsOffers).mockResolvedValue({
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
    vi.mocked(smsApi.getSmsOperators).mockResolvedValueOnce([
      { code: "any", name: "Any Operator" },
    ]);
    vi.mocked(smsApi.purchaseSmsActivation).mockRejectedValueOnce(
      new ApiClientError(
        "Unable to provision an SMS number right now.",
        502,
        "provider_error"
      )
    );

    render(<VirtualNumbersView />);

    await user.click(
      await screen.findByRole("combobox", { name: /platform \/ service/i })
    );
    await user.click(screen.getByRole("option", { name: /whatsapp/i }));
    await user.click(screen.getByRole("combobox", { name: /country/i }));
    await user.click(screen.getByRole("option", { name: /indonesia/i }));

    await waitFor(() => {
      expect(screen.getByTestId("summary-price")).toHaveTextContent("₦465.00");
    });

    await user.click(screen.getByRole("button", { name: /get virtual number/i }));

    expect(smsApi.purchaseSmsActivation).toHaveBeenCalledWith({
      service_code: "wa",
      service_name: "WhatsApp",
      country_id: 6,
      country_name: "Indonesia",
    });

    const alert = await screen.findByTestId("purchase-error-alert");
    expect(alert).toHaveTextContent("Unable to provision an SMS number right now.");
  });

  it("refreshes offers on 422 price_changed and shows Fund Wallet link on insufficient_balance", async () => {
    const user = userEvent.setup();
    vi.mocked(smsApi.getSmsServices).mockResolvedValueOnce([
      { code: "wa", name: "WhatsApp" },
    ]);
    vi.mocked(smsApi.getSmsCountries).mockResolvedValueOnce([
      { id: 6, name: "Indonesia", visible: true, retry: true },
    ]);
    vi.mocked(smsApi.getSmsOffers)
      .mockResolvedValueOnce({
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
      })
      .mockResolvedValueOnce({
        wa: {
          "6": {
            service_code: "wa",
            country_id: 6,
            available_count: 45,
            amount_kobo: 52000,
            amount_ngn: 520,
            formatted_price: "₦520.00",
            currency: "NGN",
            pricing_meta: { fx_rate: 1450, markup_percent: 30 },
          },
        },
      });
    vi.mocked(smsApi.getSmsOperators).mockResolvedValueOnce([
      { code: "any", name: "Any Operator" },
    ]);
    vi.mocked(smsApi.purchaseSmsActivation)
      .mockRejectedValueOnce(
        new ApiClientError("Offer price has changed. Please confirm the new price.", 422, "price_changed")
      )
      .mockRejectedValueOnce(
        new ApiClientError("Insufficient wallet balance.", 422, "insufficient_balance")
      );

    render(<VirtualNumbersView />);

    await user.click(
      await screen.findByRole("combobox", { name: /platform \/ service/i })
    );
    await user.click(screen.getByRole("option", { name: /whatsapp/i }));
    await user.click(screen.getByRole("combobox", { name: /country/i }));
    await user.click(screen.getByRole("option", { name: /indonesia/i }));

    await waitFor(() => {
      expect(screen.getByTestId("summary-price")).toHaveTextContent("₦465.00");
    });

    await user.click(screen.getByRole("button", { name: /get virtual number/i }));

    await waitFor(() => {
      expect(screen.getByTestId("summary-price")).toHaveTextContent("₦520.00");
      expect(screen.getByTestId("purchase-error-alert")).toHaveTextContent(
        "Offer price has changed. Please confirm the new price."
      );
    });

    await user.click(screen.getByRole("button", { name: /get virtual number/i }));

    const alert = await screen.findByTestId("purchase-error-alert");
    expect(alert).toHaveTextContent("Insufficient wallet balance.");
    expect(screen.getByRole("link", { name: /fund wallet/i })).toHaveAttribute(
      "href",
      "/wallet"
    );
  });
});
