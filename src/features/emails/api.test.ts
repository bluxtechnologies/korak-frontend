import { describe, expect, it, vi, beforeEach } from "vitest";
import { api, ApiClientError } from "@/lib/api/client";
import {
  cancelEmailActivation,
  getEmailActivation,
  getEmailActivations,
  getEmailDomains,
  getEmailErrorDetails,
  isEmailServiceUnavailableError,
  purchaseEmailActivation,
  purchaseEmailBatch,
  reorderEmailActivation,
} from "./api";

vi.mock("@/lib/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/client")>();
  return {
    ...actual,
    api: {
      get: vi.fn(),
      post: vi.fn(),
    },
  };
});

describe("Disposable Emails API Client", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches available domains for a target site", async () => {
    const domains = [
      {
        name: "gmail.com",
        count: 420,
        price_kobo: 15000,
        price_ngn: 150,
        currency: "NGN" as const,
      },
    ];
    vi.mocked(api.get).mockResolvedValueOnce({ data: domains });

    const res = await getEmailDomains("telegram.com");
    expect(api.get).toHaveBeenCalledWith("/api/v1/emails/domains", {
      params: { site: "telegram.com" },
      skipSessionEvent: true,
    });
    expect(res).toEqual(domains);
  });

  it("purchases single and batch disposable email activations", async () => {
    const single = { reference: "EML-1", email_address: "a@gmail.com" };
    vi.mocked(api.post).mockResolvedValueOnce({ data: single });

    const sRes = await purchaseEmailActivation(
      { site: "telegram.com", domain: "gmail.com" },
      "key-1"
    );
    expect(api.post).toHaveBeenCalledWith(
      "/api/v1/emails/activations",
      { site: "telegram.com", domain: "gmail.com" },
      { headers: { "Idempotency-Key": "key-1" } }
    );
    expect(sRes).toEqual(single);

    const batch = {
      batch_reference: "EMLB-9X",
      count: 3,
      activations: [single],
    };
    vi.mocked(api.post).mockResolvedValueOnce({ data: batch });

    const bRes = await purchaseEmailBatch(
      { site: "instagram.com", domain: "outlook.com", count: 3 },
      "key-2"
    );
    expect(api.post).toHaveBeenCalledWith(
      "/api/v1/emails/activations/batch",
      { site: "instagram.com", domain: "outlook.com", count: 3 },
      { headers: { "Idempotency-Key": "key-2" } }
    );
    expect(bRes).toEqual(batch);
  });

  it("lists, gets, reorders, and cancels email activations", async () => {
    vi.mocked(api.get)
      .mockResolvedValueOnce({ data: [], meta: { total: 0 } })
      .mockResolvedValueOnce({ data: { reference: "EML-1" } });
    vi.mocked(api.post)
      .mockResolvedValueOnce({ data: { reference: "EML-2" } })
      .mockResolvedValueOnce({
        data: { reference: "EML-1", status: "cancelled" },
      });

    await getEmailActivations({ status: "waiting_email", per_page: 10 });
    await getEmailActivation("EML-1");
    await reorderEmailActivation("EML-1", "key-3");
    await cancelEmailActivation("EML-1");

    expect(api.get).toHaveBeenCalledWith("/api/v1/emails/activations", {
      params: { status: "waiting_email", per_page: 10 },
    });
    expect(api.get).toHaveBeenCalledWith("/api/v1/emails/activations/EML-1");
    expect(api.post).toHaveBeenCalledWith(
      "/api/v1/emails/activations/EML-1/reorder",
      undefined,
      { headers: { "Idempotency-Key": "key-3" } }
    );
    expect(api.post).toHaveBeenCalledWith(
      "/api/v1/emails/activations/EML-1/cancel"
    );
  });

  it("preserves backend messages for 422/502/503 email errors", () => {
    const err502 = new ApiClientError(
      "Upstream email provider unreachable.",
      502,
      "provider_connection_error"
    );
    expect(getEmailErrorDetails(err502)).toEqual({
      code: "provider_connection_error",
      status: 502,
      message: "Upstream email provider unreachable.",
    });

    const err503 = new ApiClientError(
      "Disposable Emails disabled.",
      503,
      "service_unavailable"
    );
    expect(isEmailServiceUnavailableError(err503)).toBe(true);
    expect(getEmailErrorDetails(err503).message).toBe(
      "Disposable Emails disabled."
    );
  });
});
