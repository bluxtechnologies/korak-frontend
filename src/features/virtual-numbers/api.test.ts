import { describe, expect, it, vi, beforeEach } from "vitest";
import { api, ApiClientError } from "@/lib/api/client";
import {
  getSmsCountries,
  getSmsServices,
  getSmsOffers,
  getSmsOperators,
  purchaseSmsActivation,
  getSmsActivation,
  resendSmsActivation,
  finishSmsActivation,
  cancelSmsActivation,
  listSmsActivations,
  isServiceUnavailableError,
  getEarlyCancelRetrySeconds,
  getSmsPurchaseErrorDetails,
  type SmsActivation,
} from "./api";

vi.mock("@/lib/api/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api/client")>(
    "@/lib/api/client"
  );
  return {
    ...actual,
    api: {
      get: vi.fn(),
      post: vi.fn(),
    },
    generateIdempotencyKey: vi.fn(() => "idem-test-uuid-1234"),
  };
});

const SAMPLE_ACTIVATION: SmsActivation = {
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
  expires_at: "2026-12-19T14:30:00+00:00",
  received_at: null,
  cancelled_at: null,
  completed_at: null,
  refunded_at: null,
  created_at: "2026-12-19T14:15:00+00:00",
};

describe("virtual-numbers api", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches countries, services, offers, and operators", async () => {
    vi.mocked(api.get).mockResolvedValueOnce({
      data: [{ id: 6, name: "Indonesia", visible: true, retry: true }],
      meta: {},
    });
    const countries = await getSmsCountries();
    expect(countries).toHaveLength(1);
    expect(api.get).toHaveBeenCalledWith("/api/v1/sms/countries", {
      skipSessionEvent: true,
    });

    vi.mocked(api.get).mockResolvedValueOnce({
      data: [{ code: "wa", name: "WhatsApp" }],
      meta: {},
    });
    const services = await getSmsServices(6);
    expect(services[0].code).toBe("wa");
    expect(api.get).toHaveBeenCalledWith("/api/v1/sms/services", {
      params: { country_id: 6 },
      skipSessionEvent: true,
    });

    vi.mocked(api.get).mockResolvedValueOnce({
      data: {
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
      },
      meta: {},
    });
    const offers = await getSmsOffers({ services: "wa", countries: [6, 19] });
    expect(offers.wa["6"].amount_kobo).toBe(46500);
    expect(api.get).toHaveBeenCalledWith("/api/v1/sms/offers", {
      params: { services: "wa", countries: "6,19" },
      skipSessionEvent: true,
    });

    vi.mocked(api.get).mockResolvedValueOnce({
      data: [{ code: "any", name: "Any Operator" }],
      meta: {},
    });
    const operators = await getSmsOperators({ service_code: "wa", country_id: 6 });
    expect(operators[0].code).toBe("any");

    // Handles key-value map object returned by backend without crashing
    vi.mocked(api.get).mockResolvedValueOnce({
      data: { any: "Any Operator", telkomsel: "Telkomsel" },
      meta: {},
    });
    const mappedOperators = await getSmsOperators({ service_code: "wa", country_id: 6 });
    expect(mappedOperators).toEqual([
      { code: "any", name: "Any Operator" },
      { code: "telkomsel", name: "Telkomsel" },
    ]);
  });

  it("omits operator when Any Operator or empty, and includes specific operator when chosen", async () => {
    vi.mocked(api.post).mockResolvedValueOnce({ data: SAMPLE_ACTIVATION, meta: {} });

    const created = await purchaseSmsActivation({
      service_code: "wa",
      service_name: "WhatsApp",
      country_id: 6,
      country_name: "Indonesia",
      operator: "any",
    });

    expect(created.reference).toBe("SMS-A1B2C3D4E5");
    expect(api.post).toHaveBeenCalledWith(
      "/api/v1/sms/activations",
      {
        service_code: "wa",
        service_name: "WhatsApp",
        country_id: 6,
        country_name: "Indonesia",
      },
      { headers: { "Idempotency-Key": "idem-test-uuid-1234" } }
    );

    vi.mocked(api.post).mockResolvedValueOnce({ data: SAMPLE_ACTIVATION, meta: {} });

    await purchaseSmsActivation({
      service_code: "wa",
      service_name: "WhatsApp",
      country_id: 6,
      country_name: "Indonesia",
      operator: "telkomsel",
    });

    expect(api.post).toHaveBeenLastCalledWith(
      "/api/v1/sms/activations",
      {
        service_code: "wa",
        service_name: "WhatsApp",
        country_id: 6,
        country_name: "Indonesia",
        operator: "telkomsel",
      },
      { headers: { "Idempotency-Key": "idem-test-uuid-1234" } }
    );
  });

  it("polls, resends, finishes, cancels, and lists activations", async () => {
    vi.mocked(api.get).mockResolvedValueOnce({ data: SAMPLE_ACTIVATION, meta: {} });
    const polled = await getSmsActivation("SMS-A1B2C3D4E5");
    expect(polled.status).toBe("waiting_sms");

    vi.mocked(api.post).mockResolvedValueOnce({ data: SAMPLE_ACTIVATION, meta: {} });
    await resendSmsActivation("SMS-A1B2C3D4E5");
    expect(api.post).toHaveBeenCalledWith("/api/v1/sms/activations/SMS-A1B2C3D4E5/resend");

    vi.mocked(api.post).mockResolvedValueOnce({
      data: { ...SAMPLE_ACTIVATION, status: "completed", status_label: "Completed" },
      meta: {},
    });
    const finished = await finishSmsActivation("SMS-A1B2C3D4E5");
    expect(finished.status).toBe("completed");

    vi.mocked(api.post).mockResolvedValueOnce({
      data: { ...SAMPLE_ACTIVATION, status: "cancelled", status_label: "Cancelled" },
      meta: {},
    });
    const cancelled = await cancelSmsActivation("SMS-A1B2C3D4E5");
    expect(cancelled.status).toBe("cancelled");

    vi.mocked(api.get).mockResolvedValueOnce({
      data: [SAMPLE_ACTIVATION],
      meta: { current_page: 1, per_page: 15, total: 1, last_page: 1 },
    });
    const history = await listSmsActivations({ status: "waiting_sms", page: 1 });
    expect(history.data).toHaveLength(1);
    expect(history.meta.total).toBe(1);
  });

  it("detects 503 maintenance and early_cancel_denied retry_after_seconds", () => {
    const err503 = new ApiClientError("Service disabled for maintenance", 503, "service_unavailable");
    expect(isServiceUnavailableError(err503)).toBe(true);

    const earlyCancelErr = new ApiClientError(
      "Minimum activation period must pass before cancelling.",
      422,
      "early_cancel_denied",
      { retry_after_seconds: 120 as unknown as string[] }
    );
    expect(getEarlyCancelRetrySeconds(earlyCancelErr)).toBe(120);
    expect(getEarlyCancelRetrySeconds(err503)).toBeNull();
  });

  it("preserves exact backend error messages for 502 provider errors and 422 validation errors", () => {
    const err502 = new ApiClientError(
      "Unable to provision an SMS number right now.",
      502,
      "provider_error"
    );
    expect(getSmsPurchaseErrorDetails(err502)).toEqual({
      code: "provider_error",
      status: 502,
      message: "Unable to provision an SMS number right now.",
    });

    const err422 = new ApiClientError(
      "Insufficient wallet balance.",
      422,
      "insufficient_balance"
    );
    expect(getSmsPurchaseErrorDetails(err422)).toEqual({
      code: "insufficient_balance",
      status: 422,
      message: "Insufficient wallet balance.",
    });
  });
});
