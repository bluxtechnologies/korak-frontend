/**
 * Virtual Numbers (Instant SMS Activations) API service & TypeScript contracts.
 * Implements exact backend endpoints under /api/v1/sms/* per Backend Handoff.
 */
import {
  api,
  ApiClientError,
  generateIdempotencyKey,
} from "@/lib/api/client";
import { unwrapApiResponse, getSafeErrorMessage } from "@/lib/api/errors";

// ---------------------------------------------------------------------------
// TypeScript Interfaces (Exact Backend Handoff Contracts)
// ---------------------------------------------------------------------------

export type SmsActivationStatus =
  | "waiting_sms"
  | "completed"
  | "cancelled"
  | "expired"
  | "failed";

export interface SmsCountry {
  id: number;
  name: string;
  visible: boolean;
  retry: boolean;
}

export interface SmsService {
  code: string;
  name: string;
}

export interface SmsOffer {
  service_code: string;
  country_id: number;
  available_count: number;
  amount_kobo: number;
  amount_ngn: number;
  formatted_price: string;
  currency: "NGN";
  pricing_meta: {
    fx_rate: number;
    markup_percent: number;
  };
}

/**
 * Nested map returned by GET /api/v1/sms/offers:
 * offers[service_code][country_id] => SmsOffer
 */
export type SmsOffersMap = Record<string, Record<string, SmsOffer>>;

export interface SmsOperator {
  id?: string | number;
  name?: string;
  code?: string;
  [key: string]: unknown;
}

export interface PurchaseSmsActivationPayload {
  service_code: string;
  service_name?: string;
  country_id: number;
  country_name?: string;
  operator?: string;
}

export interface SmsActivation {
  id: string; // ULID
  reference: string; // e.g. "SMS-8F92A0E31C"
  service_code: string;
  service_name: string;
  country_id: number;
  country_name: string;
  country_phone_code: string | null;
  operator: string | null;
  phone_number: string;
  sms_code: string | null;
  sms_text: string | null;
  amount: number; // in kobo
  amount_formatted: string; // e.g. "₦465.00"
  currency: "NGN";
  status: SmsActivationStatus;
  status_label: string; // "Waiting SMS" | "Completed" | "Cancelled" | "Expired" | "Failed"
  can_resend_sms: boolean;
  expires_at: string | null; // ISO 8601
  received_at: string | null; // ISO 8601
  cancelled_at: string | null; // ISO 8601
  completed_at: string | null; // ISO 8601
  refunded_at: string | null; // ISO 8601 (only set if initial provisioning failed)
  created_at: string; // ISO 8601
}

export interface ApiSuccessResponse<T> {
  data: T;
  meta: Record<string, unknown>;
}

export interface PaginatedMeta {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
}

export interface PaginatedSmsActivationsResponse {
  data: SmsActivation[];
  meta: PaginatedMeta;
}

export interface ListSmsActivationsParams {
  status?: SmsActivationStatus;
  service_code?: string;
  per_page?: number;
  page?: number;
}

// ---------------------------------------------------------------------------
// Error Helpers (503 Maintenance & 422 Early Cancel Denied)
// ---------------------------------------------------------------------------

export function isServiceUnavailableError(error: unknown): boolean {
  return error instanceof ApiClientError && error.status === 503;
}

export function getServiceUnavailableMessage(
  error: unknown,
  fallback = "Virtual Numbers is temporarily unavailable for maintenance."
): string {
  if (
    error instanceof ApiClientError &&
    error.status === 503 &&
    typeof error.message === "string"
  ) {
    const trimmed = error.message.trim();
    if (
      trimmed.length > 0 &&
      !/SQLSTATE|PDOException|stack trace|\.php\b|Exception/i.test(trimmed)
    ) {
      return trimmed;
    }
  }
  return getSafeErrorMessage(error, fallback);
}

export interface SmsPurchaseErrorDetails {
  code: string;
  status: number | null;
  message: string;
}

const SMS_BACKEND_PASSTHROUGH_CODES = new Set([
  "insufficient_balance",
  "no_numbers_available",
  "price_changed",
  "invalid_operator",
  "service_unavailable",
  "provider_error",
  "provider_unavailable",
]);

/**
 * Extracts backend error code and message for POST /api/v1/sms/activations.
 * Preserves the exact backend `message` for 422, 502, and 503 responses instead of
 * overriding 502 with a generic 5xx fallback message.
 */
export function getSmsPurchaseErrorDetails(
  error: unknown,
  fallback = "Unable to purchase a virtual number right now."
): SmsPurchaseErrorDetails {
  if (error instanceof ApiClientError) {
    const trimmed =
      typeof error.message === "string" ? error.message.trim() : "";
    const isSafeBackendMessage =
      trimmed.length > 0 &&
      !/SQLSTATE|PDOException|stack trace|\.php\b|Exception/i.test(trimmed);

    const shouldUseBackendMessage =
      isSafeBackendMessage &&
      (error.status === 422 ||
        error.status === 502 ||
        error.status === 503 ||
        SMS_BACKEND_PASSTHROUGH_CODES.has(error.code));

    return {
      code: error.code || "",
      status: error.status ?? null,
      message: shouldUseBackendMessage
        ? trimmed
        : getSafeErrorMessage(error, fallback),
    };
  }

  return {
    code: "",
    status: null,
    message: getSafeErrorMessage(error, fallback),
  };
}

export function getEarlyCancelRetrySeconds(error: unknown): number | null {
  if (!(error instanceof ApiClientError) || error.code !== "early_cancel_denied") {
    return null;
  }
  const raw = (error.errors as Record<string, unknown> | undefined)
    ?.retry_after_seconds;
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return raw;
  }
  if (typeof raw === "string") {
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : null;
  }
  if (Array.isArray(raw) && raw.length > 0) {
    const parsed = Number(raw[0]);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

// ---------------------------------------------------------------------------
// API Functions
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Popularity Ranking (Platforms & Countries)
// ---------------------------------------------------------------------------

const POPULAR_SERVICE_ORDER: string[] = [
  "wa", // WhatsApp
  "tg", // Telegram
  "go", // Google / Gmail / YouTube
  "dr", // OpenAI / ChatGPT
  "ig", // Instagram
  "fb", // Facebook
  "lf", // TikTok
  "tw", // Twitter / X
  "ds", // Discord
  "wx", // Apple
  "mm", // Microsoft
  "fu", // Snapchat
  "ts", // PayPal
  "am", // Amazon
  "ub", // Uber
  "oi", // Tinder
  "nf", // Netflix
  "ka", // Shopee
  "pf", // pof
  "vi", // Viber
];

const POPULAR_SERVICE_NAMES: string[] = [
  "whatsapp",
  "telegram",
  "google",
  "gmail",
  "openai",
  "chatgpt",
  "instagram",
  "facebook",
  "tiktok",
  "twitter",
  "discord",
  "apple",
  "microsoft",
  "snapchat",
  "paypal",
  "amazon",
  "uber",
  "tinder",
  "netflix",
];

const POPULAR_COUNTRY_NAMES: string[] = [
  "nigeria",
  "united states",
  "usa",
  "united kingdom",
  "uk",
  "canada",
  "indonesia",
  "india",
  "kenya",
  "south africa",
  "ghana",
  "germany",
  "france",
  "netherlands",
  "brazil",
  "philippines",
  "turkey",
  "russia",
  "poland",
  "spain",
];

export function getServicePopularityRank(service: SmsService): number {
  const code = (service.code || "").toLowerCase();
  const name = (service.name || "").toLowerCase();

  const codeIdx = POPULAR_SERVICE_ORDER.indexOf(code);
  if (codeIdx !== -1) return codeIdx;

  const nameIdx = POPULAR_SERVICE_NAMES.findIndex((p) => name.includes(p));
  if (nameIdx !== -1) return POPULAR_SERVICE_ORDER.length + nameIdx;

  return 9999;
}

export function isPopularService(service: SmsService): boolean {
  return getServicePopularityRank(service) < 9999;
}

export function sortServicesByPopularity(services: SmsService[]): SmsService[] {
  const list = Array.isArray(services) ? [...services] : [];
  return list.sort((a, b) => {
    const rankA = getServicePopularityRank(a);
    const rankB = getServicePopularityRank(b);
    if (rankA !== rankB) return rankA - rankB;
    return (a.name || "").localeCompare(b.name || "");
  });
}

export function getCountryPopularityRank(country: SmsCountry): number {
  const name = (country.name || "").toLowerCase().trim();
  const idx = POPULAR_COUNTRY_NAMES.findIndex(
    (p) => name === p || name.startsWith(p)
  );
  return idx !== -1 ? idx : 9999;
}

export function isPopularCountry(country: SmsCountry): boolean {
  return getCountryPopularityRank(country) < 9999;
}

export function sortCountriesByPopularity(countries: SmsCountry[]): SmsCountry[] {
  const list = Array.isArray(countries) ? [...countries] : [];
  return list.sort((a, b) => {
    const rankA = getCountryPopularityRank(a);
    const rankB = getCountryPopularityRank(b);
    if (rankA !== rankB) return rankA - rankB;
    return (a.name || "").localeCompare(b.name || "");
  });
}

// ---------------------------------------------------------------------------
// Response Normalizers
// ---------------------------------------------------------------------------

export function normalizeCountriesResponse(raw: unknown): SmsCountry[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.filter(
      (c): c is SmsCountry =>
        Boolean(c && typeof c === "object" && "id" in c && "name" in c)
    );
  }
  if (typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    if (Array.isArray(obj.countries)) {
      return normalizeCountriesResponse(obj.countries);
    }
    return Object.entries(obj)
      .map(([key, val]): SmsCountry | null => {
        if (typeof val === "string") {
          const id = Number(key);
          return Number.isFinite(id)
            ? { id, name: val, visible: true, retry: false }
            : null;
        }
        if (val && typeof val === "object") {
          const entry = val as Partial<SmsCountry>;
          const id = Number(entry.id ?? key);
          if (!Number.isFinite(id) || !entry.name) return null;
          return {
            id,
            name: String(entry.name),
            visible: entry.visible ?? true,
            retry: entry.retry ?? false,
          };
        }
        return null;
      })
      .filter((item): item is SmsCountry => item !== null);
  }
  return [];
}

export function normalizeServicesResponse(raw: unknown): SmsService[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.filter(
      (s): s is SmsService =>
        Boolean(s && typeof s === "object" && "code" in s && "name" in s)
    );
  }
  if (typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    if (Array.isArray(obj.services)) {
      return normalizeServicesResponse(obj.services);
    }
    return Object.entries(obj)
      .map(([key, val]): SmsService | null => {
        if (typeof val === "string") {
          return { code: key, name: val };
        }
        if (val && typeof val === "object") {
          const entry = val as Partial<SmsService>;
          const code = String(entry.code ?? key);
          const name = String(entry.name ?? code);
          return { code, name };
        }
        return null;
      })
      .filter((item): item is SmsService => item !== null);
  }
  return [];
}

/**
 * Normalizes operator responses into SmsOperator[] regardless of whether the
 * backend returns an array, a string array, a { operators: [...] } wrapper,
 * or a key-value map such as { any: "Any Operator", telkomsel: "Telkomsel" }.
 */
export function normalizeOperatorsResponse(raw: unknown): SmsOperator[] {
  if (!raw) return [];

  if (Array.isArray(raw)) {
    return raw
      .map((item): SmsOperator | null => {
        if (typeof item === "string") {
          const trimmed = item.trim();
          return trimmed ? { code: trimmed, name: trimmed } : null;
        }
        if (item && typeof item === "object") {
          return item as SmsOperator;
        }
        return null;
      })
      .filter((item): item is SmsOperator => item !== null);
  }

  if (typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    if (Array.isArray(obj.operators)) {
      return normalizeOperatorsResponse(obj.operators);
    }
    if (Array.isArray(obj.items)) {
      return normalizeOperatorsResponse(obj.items);
    }

    return Object.entries(obj)
      .map(([key, val]): SmsOperator | null => {
        if (typeof val === "string") {
          return { code: key, name: val };
        }
        if (val && typeof val === "object") {
          const entry = val as SmsOperator;
          return {
            ...entry,
            code: entry.code ?? key,
            name: entry.name ?? String(entry.code ?? key),
          };
        }
        return null;
      })
      .filter((item): item is SmsOperator => item !== null);
  }

  return [];
}

/**
 * 4.1. Get Supported Countries
 * GET /api/v1/sms/countries
 */
export async function getSmsCountries(): Promise<SmsCountry[]> {
  const res = await api.get<ApiSuccessResponse<unknown>>(
    "/api/v1/sms/countries",
    { skipSessionEvent: true }
  );
  return normalizeCountriesResponse(unwrapApiResponse(res));
}

/**
 * 4.2. Get Supported Services / Platforms
 * GET /api/v1/sms/services?country_id=...
 */
export async function getSmsServices(countryId?: number): Promise<SmsService[]> {
  const res = await api.get<ApiSuccessResponse<unknown>>(
    "/api/v1/sms/services",
    {
      params: countryId !== undefined ? { country_id: countryId } : undefined,
      skipSessionEvent: true,
    }
  );
  return normalizeServicesResponse(unwrapApiResponse(res));
}

/**
 * 4.3. Get Live Priced Offers (NGN)
 * GET /api/v1/sms/offers?services=wa,tg&countries=6,19
 */
export async function getSmsOffers(params: {
  services: string | string[];
  countries: number | number[] | string;
}): Promise<SmsOffersMap> {
  const servicesParam = Array.isArray(params.services)
    ? params.services.join(",")
    : params.services;
  const countriesParam = Array.isArray(params.countries)
    ? params.countries.join(",")
    : String(params.countries);

  const res = await api.get<ApiSuccessResponse<SmsOffersMap>>(
    "/api/v1/sms/offers",
    {
      params: {
        services: servicesParam,
        countries: countriesParam,
      },
      skipSessionEvent: true,
    }
  );
  const data = unwrapApiResponse(res);
  return data && typeof data === "object" && !Array.isArray(data) ? data : {};
}

/**
 * 4.4. Get Telecom Operators (Optional)
 * GET /api/v1/sms/operators?service_code=...&country_id=...
 */
export async function getSmsOperators(params: {
  service_code: string;
  country_id: number;
}): Promise<SmsOperator[]> {
  const res = await api.get<ApiSuccessResponse<unknown>>(
    "/api/v1/sms/operators",
    {
      params: {
        service_code: params.service_code,
        country_id: params.country_id,
      },
      skipSessionEvent: true,
    }
  );
  return normalizeOperatorsResponse(unwrapApiResponse(res));
}

/**
 * 4.5. Purchase Instant SMS Number
 * POST /api/v1/sms/activations
 */
export async function purchaseSmsActivation(
  payload: PurchaseSmsActivationPayload,
  idempotencyKey?: string
): Promise<SmsActivation> {
  const key = idempotencyKey || generateIdempotencyKey();
  const { operator, ...rest } = payload;
  const trimmedOperator = typeof operator === "string" ? operator.trim() : "";
  const requestBody: PurchaseSmsActivationPayload = {
    ...rest,
    ...(trimmedOperator &&
    trimmedOperator.toLowerCase() !== "any" &&
    trimmedOperator.toLowerCase() !== "any operator"
      ? { operator: trimmedOperator }
      : {}),
  };

  const res = await api.post<ApiSuccessResponse<SmsActivation>>(
    "/api/v1/sms/activations",
    requestBody,
    {
      headers: {
        "Idempotency-Key": key,
      },
    }
  );
  return unwrapApiResponse(res);
}

/**
 * 4.6. Poll Single Activation / Fetch Received OTP
 * GET /api/v1/sms/activations/{reference}
 */
export async function getSmsActivation(
  reference: string
): Promise<SmsActivation> {
  const res = await api.get<ApiSuccessResponse<SmsActivation>>(
    `/api/v1/sms/activations/${encodeURIComponent(reference)}`,
    { skipNetworkMonitor: true }
  );
  return unwrapApiResponse(res);
}

/**
 * 4.7. Request Another SMS (Resend)
 * POST /api/v1/sms/activations/{reference}/resend
 */
export async function resendSmsActivation(
  reference: string
): Promise<SmsActivation> {
  const res = await api.post<ApiSuccessResponse<SmsActivation>>(
    `/api/v1/sms/activations/${encodeURIComponent(reference)}/resend`
  );
  return unwrapApiResponse(res);
}

/**
 * 4.8. Mark Activation as Finished
 * POST /api/v1/sms/activations/{reference}/finish
 */
export async function finishSmsActivation(
  reference: string
): Promise<SmsActivation> {
  const res = await api.post<ApiSuccessResponse<SmsActivation>>(
    `/api/v1/sms/activations/${encodeURIComponent(reference)}/finish`
  );
  return unwrapApiResponse(res);
}

/**
 * 4.9. Cancel Activation (No Refund)
 * POST /api/v1/sms/activations/{reference}/cancel
 */
export async function cancelSmsActivation(
  reference: string
): Promise<SmsActivation> {
  const res = await api.post<ApiSuccessResponse<SmsActivation>>(
    `/api/v1/sms/activations/${encodeURIComponent(reference)}/cancel`
  );
  return unwrapApiResponse(res);
}

/**
 * 4.10. List Activation History
 * GET /api/v1/sms/activations
 */
export async function listSmsActivations(
  params?: ListSmsActivationsParams
): Promise<PaginatedSmsActivationsResponse> {
  const res = await api.get<PaginatedSmsActivationsResponse>(
    "/api/v1/sms/activations",
    {
      params: {
        status: params?.status,
        service_code: params?.service_code || undefined,
        per_page: params?.per_page ?? 15,
        page: params?.page ?? 1,
      },
    }
  );
  return res;
}
