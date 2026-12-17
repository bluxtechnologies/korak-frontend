import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import {
  proxy,
  hasSessionCookie,
  isSafeRedirectPath,
} from "./proxy";
import { ROUTES } from "@/config/navigation";

function createMockRequest(url: string, cookies: Record<string, string> = {}) {
  const req = new NextRequest(new URL(url, "http://localhost:3000"));
  Object.entries(cookies).forEach(([key, val]) => {
    req.cookies.set(key, val);
  });
  return req;
}

describe("Next.js 16 Proxy & Session Checking (F11.1 / P3.5)", () => {
  describe("hasSessionCookie", () => {
    it("returns true when laravel_session is present", () => {
      const req = createMockRequest("/overview", { laravel_session: "sess_123" });
      expect(hasSessionCookie(req)).toBe(true);
    });

    it("returns true when korak_session is present", () => {
      const req = createMockRequest("/overview", { korak_session: "sess_456" });
      expect(hasSessionCookie(req)).toBe(true);
    });

    it("returns true when XSRF-TOKEN is present", () => {
      const req = createMockRequest("/overview", { "XSRF-TOKEN": "xsrf_token" });
      expect(hasSessionCookie(req)).toBe(true);
    });

    it("returns false when no session cookies are present", () => {
      const req = createMockRequest("/overview", { theme: "dark" });
      expect(hasSessionCookie(req)).toBe(false);
    });

    it("returns false when cookies are completely empty", () => {
      const req = createMockRequest("/overview");
      expect(hasSessionCookie(req)).toBe(false);
    });
  });

  describe("isSafeRedirectPath", () => {
    it("accepts valid relative paths", () => {
      expect(isSafeRedirectPath("/overview")).toBe(true);
      expect(isSafeRedirectPath("/orders?status=active")).toBe(true);
      expect(isSafeRedirectPath("/settings/profile")).toBe(true);
    });

    it("rejects open-redirect malicious URLs", () => {
      expect(isSafeRedirectPath(null)).toBe(false);
      expect(isSafeRedirectPath("")).toBe(false);
      expect(isSafeRedirectPath("https://evil.com")).toBe(false);
      expect(isSafeRedirectPath("//evil.com")).toBe(false);
      expect(isSafeRedirectPath("/\\evil.com")).toBe(false);
      expect(isSafeRedirectPath("javascript:alert(1)")).toBe(false);
    });
  });

  describe("proxy routing", () => {
    it("allows public guest landing page '/' without redirecting to login", () => {
      const req = createMockRequest("/");
      const res = proxy(req);

      expect(res.status).toBe(200);
    });

    it("lets the local Sanctum proxy through without a session cookie", () => {
      const req = createMockRequest("/sanctum/csrf-cookie");
      expect(proxy(req).status).toBe(200);
    });

    it("allows public guest legal and connection-lost routes without session cookie", () => {
      const privacyReq = createMockRequest(ROUTES.PRIVACY);
      expect(proxy(privacyReq).status).toBe(200);

      const termsReq = createMockRequest(ROUTES.TERMS);
      expect(proxy(termsReq).status).toBe(200);

      const connReq = createMockRequest(ROUTES.CONNECTION_LOST);
      expect(proxy(connReq).status).toBe(200);
    });

    it("allows public auth routes including /auth/reset-password without session cookie", () => {
      expect(proxy(createMockRequest(ROUTES.LOGIN)).status).toBe(200);
      expect(proxy(createMockRequest(ROUTES.REGISTER)).status).toBe(200);
      expect(proxy(createMockRequest(ROUTES.FORGOT_PASSWORD)).status).toBe(200);
      expect(
        proxy(
          createMockRequest("/auth/reset-password?token=tok_1&email=user%40example.com")
        ).status
      ).toBe(200);
    });

    it("redirects protected route to '/login?intended=...' when no session cookie exists", () => {
      const req = createMockRequest("/orders?page=2");
      const res = proxy(req);

      expect(res.status).toBe(307);
      const location = res.headers.get("location");
      expect(location).toBe(
        "http://localhost:3000/login?intended=%2Forders%3Fpage%3D2"
      );
    });

    it("allows protected route to pass through when session cookie exists", () => {
      const req = createMockRequest("/orders", { laravel_session: "valid_session" });
      const res = proxy(req);

      expect(res.status).toBe(200);
    });
  });
});
