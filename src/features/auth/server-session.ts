import { redirect } from "next/navigation";
import { cookies, headers } from "next/headers";
import { connection } from "next/server";
import { serverApi } from "@/lib/api/server";
import { unwrapApiResponse } from "@/lib/api/errors";
import { ApiClientError } from "@/lib/api/client";
import type { ApiResponse, CustomerProfile } from "@/lib/api/types";
import { type AuthUser, MOCK_AUTH_USER, resolveRealName } from "./api";
import { isMockModeEnabled } from "@/lib/api/mock-mode";
import { ROUTES } from "@/config/navigation";

function isPublicAuthPath(pathname: string): boolean {
  return (
    pathname.startsWith(ROUTES.LOGIN) ||
    pathname.startsWith(ROUTES.REGISTER) ||
    pathname.startsWith(ROUTES.SESSION_EXPIRED) ||
    pathname.startsWith(ROUTES.FORGOT_PASSWORD) ||
    pathname.startsWith(ROUTES.RESET_PASSWORD) ||
    pathname.startsWith(ROUTES.VERIFY_DEVICE)
  );
}

export function isNextRedirectError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof (error as { digest?: unknown }).digest === "string" &&
    ((error as { digest: string }).digest.startsWith("NEXT_REDIRECT") ||
      (error as { digest: string }).digest.startsWith("NEXT_NOT_FOUND"))
  );
}

function extractVerifiedAuthUser(payload: unknown): AuthUser | null {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return null;
  }
  const record = payload as Record<string, unknown>;
  const candidate =
    record.user && typeof record.user === "object" && !Array.isArray(record.user)
      ? (record.user as Record<string, unknown>)
      : record;

  if (
    (typeof candidate.id !== "string" && typeof candidate.id !== "number") ||
    String(candidate.id).trim().length === 0
  ) {
    return null;
  }

  return {
    ...(candidate as unknown as AuthUser),
    id: String(candidate.id),
  };
}

/**
 * Verifies the customer session on the server via GET /api/v1/auth/me per Doc 04 §6.
 * Called in Server Components (e.g. (dashboard)/layout.tsx) before rendering protected pages.
 *
 * Handling per Doc 04 §4:
 * - 401: Session missing or expired -> redirects to Session Expired page preserving intended path
 * - 423: Account locked -> redirects to plain login (no lockout hint, D-017)
 * - Valid: Returns verified AuthUser
 */
export async function requireAuthUser(intendedPath?: string): Promise<AuthUser> {
  try {
    await connection();
  } catch {
    // headers()/connection() might throw in test or non-request environments
  }

  let resolvedIntended = intendedPath || ROUTES.OVERVIEW;

  try {
    const incomingHeaders = await headers();
    const referer = incomingHeaders.get("referer");
    if (!intendedPath && referer) {
      try {
        const url = new URL(referer);
        if (
          url.pathname &&
          url.pathname.startsWith("/") &&
          !isPublicAuthPath(url.pathname)
        ) {
          resolvedIntended = `${url.pathname}${url.search}`;
        }
      } catch {
        // Ignore invalid referer URLs
      }
    }
  } catch {
    // headers() might throw in environments without request context (e.g., unit test mocks)
  }

  try {
    const raw = await serverApi.get<ApiResponse<AuthUser>>("/api/v1/auth/me");
    const unwrapped = unwrapApiResponse(raw);
    const user = extractVerifiedAuthUser(unwrapped);

    if (!user) {
      throw new ApiClientError(
        "Invalid authentication payload received from server.",
        502,
        "invalid_api_response"
      );
    }

    // If user's name is missing or identical to username, query /api/v1/profile to resolve real user name
    const resolved = resolveRealName(user);
    if (!resolved || (user.username && resolved.toLowerCase() === user.username.toLowerCase())) {
      try {
        const profileRaw = await serverApi.get<ApiResponse<CustomerProfile>>("/api/v1/profile");
        const profileUnwrapped = unwrapApiResponse(profileRaw);
        if (
          profileUnwrapped &&
          typeof profileUnwrapped === "object" &&
          !Array.isArray(profileUnwrapped)
        ) {
          const profile = profileUnwrapped as CustomerProfile;
          user.first_name = profile.first_name ?? user.first_name;
          user.last_name = profile.last_name ?? user.last_name;
          user.full_name = profile.full_name ?? user.full_name;
          const profileResolved = resolveRealName(profile);
          if (profileResolved) {
            user.name = profileResolved;
          }
        }
      } catch {
        // Non-blocking: retain existing session user if profile call fails
      }
    } else {
      user.name = resolved;
    }

    return user;
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }

    if (error instanceof ApiClientError) {
      const status = error.status ?? (error as { statusCode?: number }).statusCode;

      if (
        isMockModeEnabled() &&
        (status === 401 || status === 0 || status === 500 || error.code === "network_error")
      ) {
        return MOCK_AUTH_USER;
      }

      if (status === 401) {
        // Session missing or expired (Doc 04 §4)
        const intendedParam = encodeURIComponent(resolvedIntended);
        redirect(`${ROUTES.SESSION_EXPIRED}?intended=${intendedParam}`);
      }

      if (status === 423) {
        // Account locked (Doc 04 §4): no lockout detail in the URL (D-017)
        redirect(ROUTES.LOGIN);
      }
    }

    if (isMockModeEnabled()) {
      return MOCK_AUTH_USER;
    }

    // Rethrow to let error boundary handle 500 or unexpected exceptions
    throw error;
  }
}

/**
 * Dashboard layout wrapper around requireAuthUser().
 * - Preserves immediate server redirects on 401 (/session-expired) and 423 (/login).
 * - When an upstream proxy/WAF/timeout prevents Vercel's SSR runtime from reaching
 *   Laravel's JSON API (e.g. 502 invalid_api_response, 429, 5xx, or network_timeout),
 *   returns null instead of crashing the Server Component tree with React error #441,
 *   allowing DashboardShell to gate and verify the session via GET /api/v1/auth/me
 *   in the customer's browser before rendering any protected content.
 */
export async function resolveDashboardAuthUser(
  intendedPath?: string
): Promise<AuthUser | null> {
  try {
    return await requireAuthUser(intendedPath);
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }

    if (error instanceof ApiClientError && error.status === 403) {
      throw error;
    }

    return null;
  }
}

const AUTH_SESSION_COOKIE_NAMES = [
  "korak-api-session",
  "korak_session",
  "laravel_session",
];

/**
 * Non-throwing server session check for public guest and auth routes.
 * Checks incoming cookies first so unauthenticated visitors with no session cookie
 * trigger zero backend API requests (preserving rate limits).
 * Returns verified AuthUser if the session is active, or null otherwise.
 */
export async function getOptionalServerAuthUser(): Promise<AuthUser | null> {
  try {
    await connection();
  } catch {
    // Ignore outside request context (e.g. unit tests)
  }

  try {
    const cookieStore = await cookies();
    const allCookies = cookieStore.getAll();
    const hasSession = allCookies.some((c) => {
      const lower = c.name.toLowerCase();
      return (
        AUTH_SESSION_COOKIE_NAMES.some((name) => lower.includes(name)) ||
        lower.endsWith("_session") ||
        lower === "session"
      );
    });

    if (!hasSession) {
      return null;
    }

    const raw = await serverApi.get<ApiResponse<AuthUser>>("/api/v1/auth/me");
    const unwrapped = unwrapApiResponse(raw);
    const user = extractVerifiedAuthUser(unwrapped);
    if (!user) {
      return null;
    }

    const resolved = resolveRealName(user);
    if (resolved) {
      user.name = resolved;
    }

    return user;
  } catch {
    return null;
  }
}

