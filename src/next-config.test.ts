import { describe, expect, it } from "vitest";
import nextConfig, {
  buildContentSecurityPolicy,
  buildSecurityHeaders,
} from "../next.config.mjs";

describe("next.config.mjs routing and security headers (P3.2 & P3.5)", () => {
  it("rewrites backend /auth/reset-password email links to /reset-password preserving query params", async () => {
    expect(typeof nextConfig.rewrites).toBe("function");
    const rewrites = await nextConfig.rewrites!();
    const rules = Array.isArray(rewrites)
      ? rewrites
      : [
          ...(rewrites.beforeFiles ?? []),
          ...(rewrites.afterFiles ?? []),
          ...(rewrites.fallback ?? []),
        ];

    expect(rules).toContainEqual({
      source: "/auth/reset-password",
      destination: "/reset-password",
    });
  });

  it("configures production CSP, X-Content-Type-Options, Referrer-Policy, frame-ancestors, and HSTS", () => {
    const headers = buildSecurityHeaders({
      nodeEnv: "production",
      apiUrl: "https://backend.korakdigital.com/api/v1",
      backendUrl: "https://backend.korakdigital.com",
    });
    const map = new Map(headers.map((h) => [h.key, h.value]));

    expect(map.get("X-Content-Type-Options")).toBe("nosniff");
    expect(map.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(map.get("X-Frame-Options")).toBe("DENY");
    expect(map.get("Strict-Transport-Security")).toBe(
      "max-age=63072000; includeSubDomains; preload"
    );

    const csp = map.get("Content-Security-Policy") ?? "";
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("connect-src 'self' https://backend.korakdigital.com");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).not.toContain("'unsafe-eval'");
  });

  it("omits HSTS and permits local backend ports in development mode", () => {
    const headers = buildSecurityHeaders({ nodeEnv: "development" });
    const map = new Map(headers.map((h) => [h.key, h.value]));

    expect(map.has("Strict-Transport-Security")).toBe(false);
    const csp = buildContentSecurityPolicy({ nodeEnv: "development" });
    expect(csp).toContain("http://localhost:8070");
    expect(csp).toContain("'unsafe-eval'");
  });

  it("applies global security headers to '/(.*)' while keeping /sw.js headers and hiding X-Powered-By", async () => {
    expect(nextConfig.poweredByHeader).toBe(false);
    const entries = await nextConfig.headers!();
    expect(entries.some((e) => e.source === "/(.*)")).toBe(true);
    expect(entries.some((e) => e.source === "/sw.js")).toBe(true);
  });
});
