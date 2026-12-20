import { describe, expect, it, vi, beforeEach } from "vitest";
import { ApiClientError, api } from "@/lib/api/client";
import {
  clearServicesStatusCache,
  fetchAllServicesStatus,
  fetchServiceStatus,
  parseServiceUnavailableError,
} from "./api";

vi.mock("@/lib/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/client")>();
  return {
    ...actual,
    api: {
      get: vi.fn(),
    },
  };
});

describe("services availability api", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearServicesStatusCache();
  });

  describe("parseServiceUnavailableError", () => {
    it("parses ApiClientError 503 with structured errors", () => {
      const err = new ApiClientError(
        "Airtime recharge is currently undergoing scheduled maintenance.",
        503,
        "service_unavailable",
        {
          service: ["airtime"],
          name: ["Airtime VTU"],
          unavailable_headline: ["Airtime Service Unavailable"],
          maintenance_message: [
            "Airtime recharge is currently undergoing scheduled maintenance. Please check back shortly.",
          ],
        }
      );

      expect(parseServiceUnavailableError(err)).toEqual({
        headline: "Airtime Service Unavailable",
        message:
          "Airtime recharge is currently undergoing scheduled maintenance. Please check back shortly.",
        serviceCode: "airtime",
        serviceName: "Airtime VTU",
      });
    });

    it("sanitizes internal leaks in maintenance message", () => {
      const err = new ApiClientError(
        "SQLSTATE[HY000] PDOException in /var/www/app/Service.php",
        503,
        "service_unavailable"
      );

      const parsed = parseServiceUnavailableError(
        err,
        "Data Unavailable",
        "Fallback safe message."
      );
      expect(parsed).toEqual({
        headline: "Data Unavailable",
        message: "Fallback safe message.",
        serviceCode: undefined,
        serviceName: undefined,
      });
    });

    it("returns null for non-503 errors", () => {
      const err = new ApiClientError("Validation failed", 422, "validation_failed");
      expect(parseServiceUnavailableError(err)).toBeNull();
    });
  });

  describe("fetchAllServicesStatus", () => {
    it("fetches /api/v1/services and caches results for 30s", async () => {
      vi.mocked(api.get).mockResolvedValueOnce({
        data: [
          {
            name: "Airtime VTU",
            code: "airtime",
            category: "telecom",
            description: "Instant airtime",
            icon: "smartphone",
            is_active: false,
            unavailable_headline: "Airtime Service Unavailable",
            maintenance_message: "Maintenance in progress.",
          },
        ],
        meta: {},
      });

      const first = await fetchAllServicesStatus();
      const second = await fetchAllServicesStatus();

      expect(first).toHaveLength(1);
      expect(second).toHaveLength(1);
      expect(api.get).toHaveBeenCalledTimes(1);
      expect(api.get).toHaveBeenCalledWith("/api/v1/services");
    });
  });

  describe("fetchServiceStatus", () => {
    it("returns active service status on 200 OK", async () => {
      vi.mocked(api.get).mockResolvedValueOnce({
        data: {
          name: "Mobile Data Bundles",
          code: "data",
          category: "telecom",
          description: "Data",
          icon: "wifi",
          is_active: true,
          unavailable_headline: "Mobile Data Service Unavailable",
          maintenance_message: null,
        },
        meta: {},
      });

      const res = await fetchServiceStatus("data");
      expect(res?.is_active).toBe(true);
      expect(res?.code).toBe("data");
    });

    it("returns inactive status with headline and message when backend returns 503", async () => {
      vi.mocked(api.get).mockRejectedValueOnce(
        new ApiClientError(
          "Airtime recharge is currently undergoing scheduled maintenance.",
          503,
          "service_unavailable",
          {
            service: ["airtime"],
            name: ["Airtime VTU"],
            unavailable_headline: ["Airtime Service Unavailable"],
            maintenance_message: [
              "Airtime recharge is currently undergoing scheduled maintenance.",
            ],
          }
        )
      );

      const res = await fetchServiceStatus("airtime");
      expect(res).toMatchObject({
        code: "airtime",
        name: "Airtime VTU",
        is_active: false,
        unavailable_headline: "Airtime Service Unavailable",
        maintenance_message:
          "Airtime recharge is currently undergoing scheduled maintenance.",
      });
    });

    it("returns null on non-503 errors so callers do not false-block", async () => {
      vi.mocked(api.get).mockRejectedValueOnce(
        new ApiClientError("Not found", 404, "not_found")
      );

      const res = await fetchServiceStatus("airtime");
      expect(res).toBeNull();
    });
  });
});
