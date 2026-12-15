import { describe, expect, it } from "vitest";
import nextConfig from "../next.config.mjs";

describe("next.config.mjs routing contracts (P3.2 / D-016)", () => {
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
});
