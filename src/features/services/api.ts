import { api, ApiClientError } from "@/lib/api/client";
import { unwrapApiResponse } from "@/lib/api/errors";
import type {
  ApiResponse,
  KorakServiceCode,
  KorakServiceStatus,
} from "@/lib/api/types";

export interface ParsedServiceUnavailable {
  headline: string;
  message: string;
  serviceCode?: string;
  serviceName?: string;
}

const DEFAULT_UNAVAILABLE_HEADLINE = "Service Unavailable";
const DEFAULT_UNAVAILABLE_MESSAGE =
  "This service is currently undergoing scheduled maintenance. Please check back shortly.";

const SERVICES_CACHE_TTL_MS = 30_000;

let cachedServices: KorakServiceStatus[] | null = null;
let cachedAt = 0;
let inFlightServicesPromise: Promise<KorakServiceStatus[]> | null = null;

/**
 * Clears the in-memory services status cache (useful in tests or manual refresh).
 */
export function clearServicesStatusCache(): void {
  cachedServices = null;
  cachedAt = 0;
  inFlightServicesPromise = null;
}

/**
 * Parses a 503 `service_unavailable` error (ApiClientError or plain error shape)
 * into a clean headline + message for `<ServiceUnavailable />`.
 */
export function parseServiceUnavailableError(
  error: unknown,
  fallbackHeadline: string = DEFAULT_UNAVAILABLE_HEADLINE,
  fallbackMessage: string = DEFAULT_UNAVAILABLE_MESSAGE
): ParsedServiceUnavailable | null {
  if (!error || typeof error !== "object") return null;

  const errObj = error as {
    status?: number;
    code?: string;
    message?: string;
    errors?: Record<string, unknown>;
    response?: {
      status?: number;
      data?: {
        code?: string;
        message?: string;
        errors?: Record<string, unknown>;
      };
    };
  };

  const status = errObj.status ?? errObj.response?.status;
  const code = errObj.code ?? errObj.response?.data?.code;

  if (status !== 503 && code !== "service_unavailable") {
    return null;
  }

  const errors = errObj.errors ?? errObj.response?.data?.errors;
  const firstString = (key: string): string | undefined => {
    const val = errors?.[key];
    if (Array.isArray(val) && typeof val[0] === "string" && val[0].trim()) {
      return val[0].trim();
    }
    if (typeof val === "string" && val.trim()) {
      return val.trim();
    }
    return undefined;
  };

  const rawMessage =
    firstString("maintenance_message") ??
    (typeof errObj.message === "string" && errObj.message.trim()
      ? errObj.message.trim()
      : undefined) ??
    (typeof errObj.response?.data?.message === "string" &&
    errObj.response.data.message.trim()
      ? errObj.response.data.message.trim()
      : undefined) ??
    fallbackMessage;

  const safeMessage = /SQLSTATE|PDOException|stack trace|\.php\b|Exception/i.test(
    rawMessage
  )
    ? fallbackMessage
    : rawMessage;

  const headline = firstString("unavailable_headline") ?? fallbackHeadline;
  const serviceCode = firstString("service");
  const serviceName = firstString("name");

  return {
    headline,
    message: safeMessage,
    serviceCode,
    serviceName,
  };
}

/**
 * Fetches all Korak services status from `GET /api/v1/services` with a 30s cache.
 */
export async function fetchAllServicesStatus(options?: {
  force?: boolean;
}): Promise<KorakServiceStatus[]> {
  const now = Date.now();
  if (
    !options?.force &&
    cachedServices !== null &&
    now - cachedAt < SERVICES_CACHE_TTL_MS
  ) {
    return cachedServices;
  }

  if (!options?.force && inFlightServicesPromise) {
    return inFlightServicesPromise;
  }

  inFlightServicesPromise = api
    .get<ApiResponse<KorakServiceStatus[]>>("/api/v1/services")
    .then((res) => {
      const data = unwrapApiResponse(res);
      const list = Array.isArray(data) ? data : [];
      cachedServices = list;
      cachedAt = Date.now();
      return list;
    })
    .finally(() => {
      inFlightServicesPromise = null;
    });

  return inFlightServicesPromise;
}

/**
 * Checks a single service's availability via `GET /api/v1/services/{code}`.
 * Returns `KorakServiceStatus` if available or explicitly 503 unavailable.
 * Returns `null` if the endpoint is unreachable/not found so callers don't false-block.
 */
export async function fetchServiceStatus(
  code: KorakServiceCode | string
): Promise<KorakServiceStatus | null> {
  try {
    const res = await api.get<ApiResponse<KorakServiceStatus>>(
      `/api/v1/services/${encodeURIComponent(code)}`
    );
    const data = unwrapApiResponse(res);
    return data ?? null;
  } catch (err: unknown) {
    const parsed = parseServiceUnavailableError(err);
    if (parsed) {
      return {
        name: parsed.serviceName ?? code,
        code: parsed.serviceCode ?? code,
        category: "telecom",
        description: null,
        icon: "wrench",
        is_active: false,
        unavailable_headline: parsed.headline,
        maintenance_message: parsed.message,
      };
    }

    // If it was a generic 503 ApiClientError without parsed body
    if (err instanceof ApiClientError && err.status === 503) {
      return {
        name: code,
        code,
        category: "telecom",
        description: null,
        icon: "wrench",
        is_active: false,
        unavailable_headline: DEFAULT_UNAVAILABLE_HEADLINE,
        maintenance_message: DEFAULT_UNAVAILABLE_MESSAGE,
      };
    }

    return null;
  }
}
