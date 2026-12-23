import {
  api,
  ApiClientError,
  generateIdempotencyKey,
} from "@/lib/api/client";
import { getSafeErrorMessage } from "@/lib/api/errors";

// ---------------------------------------------------------------------------
// Types (Backend Handoff #27 — /api/v1/emails/*)
// ---------------------------------------------------------------------------

export type EmailActivationStatus =
  | "waiting_email"
  | "completed"
  | "cancelled"
  | "failed";

export interface EmailDomainOffer {
  name: string;
  count: number;
  price_kobo: number;
  price_ngn: number;
  currency: "NGN";
}

export interface EmailActivation {
  id: string;
  reference: string;
  batch_reference: string | null;
  site: string;
  domain: string;
  email_address: string;
  verification_code: string | null;
  email_message: string | null;
  amount_kobo: number;
  amount_ngn: string;
  currency: string;
  status: EmailActivationStatus;
  status_label: string;
  is_open: boolean;
  received_at: string | null;
  cancelled_at: string | null;
  completed_at: string | null;
  refunded_at: string | null;
  created_at: string;
}

export interface PurchaseEmailPayload {
  site: string;
  domain: string;
  max_price_usd?: number;
}

export interface PurchaseEmailBatchPayload {
  site: string;
  domain: string;
  count: number;
}

export interface PurchaseEmailBatchResult {
  batch_reference: string | null;
  count: number;
  activations: EmailActivation[];
}

export interface ListEmailActivationsParams {
  status?: EmailActivationStatus;
  batch_reference?: string;
  per_page?: number;
  page?: number;
}

export interface PaginatedEmailActivationsMeta {
  pagination?: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
  current_page?: number;
  per_page?: number;
  total?: number;
  last_page?: number;
  [key: string]: unknown;
}

export interface PaginatedEmailActivationsResponse {
  data: EmailActivation[];
  meta: PaginatedEmailActivationsMeta;
}

export interface EmailErrorDetails {
  code: string;
  status: number | null;
  message: string;
}

// ---------------------------------------------------------------------------
// Helpers & Error Extraction
// ---------------------------------------------------------------------------

function unwrapData<T>(payload: unknown): T {
  if (
    payload &&
    typeof payload === "object" &&
    "data" in payload &&
    (payload as { data?: unknown }).data !== undefined
  ) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

const PASSTHROUGH_EMAIL_CODES = new Set([
  "insufficient_balance",
  "validation_failed",
  "email_domains_failed",
  "provider_connection_error",
  "email_activation_not_found",
  "service_unavailable",
]);

export function isEmailServiceUnavailableError(error: unknown): boolean {
  if (error instanceof ApiClientError) {
    return error.status === 503 || error.code === "service_unavailable";
  }
  return false;
}

export function getEmailErrorDetails(
  error: unknown,
  fallback = "Unable to process disposable email request right now."
): EmailErrorDetails {
  if (error instanceof ApiClientError) {
    const trimmed =
      typeof error.message === "string" ? error.message.trim() : "";
    const isSafeMessage =
      trimmed.length > 0 &&
      !/SQLSTATE|PDOException|stack trace|\.php\b|Exception/i.test(trimmed);

    const shouldUseBackend =
      isSafeMessage &&
      (error.status === 404 ||
        error.status === 422 ||
        error.status === 502 ||
        error.status === 503 ||
        PASSTHROUGH_EMAIL_CODES.has(error.code));

    return {
      code: error.code || "",
      status: error.status ?? null,
      message: shouldUseBackend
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

// ---------------------------------------------------------------------------
// API Functions (/api/v1/emails/*)
// ---------------------------------------------------------------------------

/**
 * 2.1 List Available Domains & NGN Pricing
 * GET /api/v1/emails/domains?site=telegram.com
 */
export async function getEmailDomains(
  site: string
): Promise<EmailDomainOffer[]> {
  const res = await api.get<{ data: EmailDomainOffer[] }>(
    "/api/v1/emails/domains",
    {
      params: { site: site.trim() },
      skipSessionEvent: true,
    }
  );
  const data = unwrapData<unknown>(res);
  return Array.isArray(data) ? (data as EmailDomainOffer[]) : [];
}

/**
 * 2.2 Purchase Single Disposable Email
 * POST /api/v1/emails/activations
 */
export async function purchaseEmailActivation(
  payload: PurchaseEmailPayload,
  idempotencyKey?: string
): Promise<EmailActivation> {
  const key = idempotencyKey || generateIdempotencyKey();
  const res = await api.post<{ data: EmailActivation }>(
    "/api/v1/emails/activations",
    payload,
    {
      headers: { "Idempotency-Key": key },
    }
  );
  return unwrapData<EmailActivation>(res);
}

/**
 * 2.3 Purchase Batch Disposable Emails (1 to 10)
 * POST /api/v1/emails/activations/batch
 */
export async function purchaseEmailBatch(
  payload: PurchaseEmailBatchPayload,
  idempotencyKey?: string
): Promise<PurchaseEmailBatchResult> {
  const key = idempotencyKey || generateIdempotencyKey();
  const res = await api.post<{ data: PurchaseEmailBatchResult }>(
    "/api/v1/emails/activations/batch",
    payload,
    {
      headers: { "Idempotency-Key": key },
    }
  );
  return unwrapData<PurchaseEmailBatchResult>(res);
}

/**
 * 2.4 List Customer Email Activations
 * GET /api/v1/emails/activations
 */
export async function getEmailActivations(
  params?: ListEmailActivationsParams
): Promise<PaginatedEmailActivationsResponse> {
  const res = await api.get<PaginatedEmailActivationsResponse>(
    "/api/v1/emails/activations",
    {
      params: params as Record<string, string | number | boolean | undefined>,
    }
  );
  const data = Array.isArray(res?.data) ? res.data : [];
  return {
    data,
    meta: res?.meta ?? {},
  };
}

/**
 * 2.5 Get Single Email Activation (Auto-Syncs OTP / Message)
 * GET /api/v1/emails/activations/{reference}
 */
export async function getEmailActivation(
  reference: string
): Promise<EmailActivation> {
  const res = await api.get<{ data: EmailActivation }>(
    `/api/v1/emails/activations/${encodeURIComponent(reference)}`
  );
  return unwrapData<EmailActivation>(res);
}

/**
 * 2.6 Reorder Existing Email Activation
 * POST /api/v1/emails/activations/{reference}/reorder
 */
export async function reorderEmailActivation(
  reference: string,
  idempotencyKey?: string
): Promise<EmailActivation> {
  const key = idempotencyKey || generateIdempotencyKey();
  const res = await api.post<{ data: EmailActivation }>(
    `/api/v1/emails/activations/${encodeURIComponent(reference)}/reorder`,
    undefined,
    {
      headers: { "Idempotency-Key": key },
    }
  );
  return unwrapData<EmailActivation>(res);
}

/**
 * 2.7 Cancel & Refund Waiting Email Activation
 * POST /api/v1/emails/activations/{reference}/cancel
 */
export async function cancelEmailActivation(
  reference: string
): Promise<EmailActivation> {
  const res = await api.post<{ data: EmailActivation }>(
    `/api/v1/emails/activations/${encodeURIComponent(reference)}/cancel`
  );
  return unwrapData<EmailActivation>(res);
}
