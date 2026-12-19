/**
 * Builds the Content-Security-Policy header value for Korak Digitals (Doc 08 §9, F20.5).
 * Explicitly permits API connections to backend.korakdigital.com (and configured env origins)
 * so cross-origin Sanctum SPA requests are never blocked by CSP.
 *
 * @param {object} [opts]
 * @param {string} [opts.nodeEnv]
 * @param {string} [opts.apiUrl]
 * @param {string} [opts.backendUrl]
 */
export function buildContentSecurityPolicy(opts = {}) {
  const nodeEnv = opts.nodeEnv ?? process.env.NODE_ENV ?? "development";
  const isProd = nodeEnv === "production";

  const backendOrigins = new Set(["https://backend.korakdigital.com"]);
  for (const rawUrl of [
    opts.backendUrl ?? process.env.NEXT_PUBLIC_BACKEND_URL,
    opts.apiUrl ?? process.env.NEXT_PUBLIC_API_URL,
  ]) {
    if (rawUrl) {
      try {
        backendOrigins.add(new URL(rawUrl).origin);
      } catch {
        // Ignore malformed env values
      }
    }
  }

  if (!isProd) {
    backendOrigins.add("http://localhost:8070");
    backendOrigins.add("http://localhost:8000");
    backendOrigins.add("http://127.0.0.1:8070");
    backendOrigins.add("http://127.0.0.1:8000");
    backendOrigins.add("ws://localhost:3000");
  }

  const originList = Array.from(backendOrigins).join(" ");
  const scriptSrc = isProd
    ? "script-src 'self' 'unsafe-inline'"
    : "script-src 'self' 'unsafe-inline' 'unsafe-eval'";

  const directives = [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: ${originList}`,
    "font-src 'self' data:",
    `connect-src 'self' ${originList}`,
    "worker-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];

  if (isProd) {
    directives.push("upgrade-insecure-requests");
  }

  return directives.join("; ");
}

/**
 * Builds the global security response headers (Doc 08 §9, F20.5).
 *
 * @param {object} [opts]
 * @param {string} [opts.nodeEnv]
 * @param {string} [opts.apiUrl]
 * @param {string} [opts.backendUrl]
 */
export function buildSecurityHeaders(opts = {}) {
  const nodeEnv = opts.nodeEnv ?? process.env.NODE_ENV ?? "development";
  const isProd = nodeEnv === "production";

  const headers = [
    {
      key: "Content-Security-Policy",
      value: buildContentSecurityPolicy(opts),
    },
    {
      key: "X-Content-Type-Options",
      value: "nosniff",
    },
    {
      key: "Referrer-Policy",
      value: "strict-origin-when-cross-origin",
    },
    {
      key: "X-Frame-Options",
      value: "DENY",
    },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=()",
    },
  ];

  if (isProd) {
    headers.push({
      key: "Strict-Transport-Security",
      value: "max-age=63072000; includeSubDomains; preload",
    });
  }

  return headers;
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: buildSecurityHeaders(),
      },
      {
        source: "/sw.js",
        headers: [
          {
            key: "Content-Type",
            value: "application/javascript; charset=utf-8",
          },
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/dashboard",
        destination: "/overview",
        permanent: true,
      },
      {
        source: "/numbers",
        destination: "/virtual-numbers",
        permanent: false,
      },
      {
        source: "/numbers/otp",
        destination: "/virtual-numbers",
        permanent: false,
      },
      {
        source: "/numbers/rent",
        destination: "/virtual-numbers",
        permanent: false,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/auth/reset-password",
        destination: "/reset-password",
      },
      {
        source: "/auth/login",
        destination: "/login",
      },
      {
        source: "/auth/register",
        destination: "/register",
      },
      {
        source: "/auth/forgot-password",
        destination: "/forgot-password",
      },
    ];
  },
};

export default nextConfig;
