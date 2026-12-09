import type { NextConfig } from "next";

const dev = process.env.NODE_ENV !== "production";

/** SPEC §10.6. Turnstile needs challenges.cloudflare.com for its script and iframe. */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""} https://challenges.cloudflare.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-src https://challenges.cloudflare.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const nextConfig: NextConfig = {
  // The app is almost entirely dynamic (live capacity, per-token tickets, admin),
  // so Cache Components would only add Suspense boilerplate. Opt out explicitly.
  cacheComponents: false,
  partialPrefetching: false,
  poweredByHeader: false,
  // Satori reads the ticket/OG fonts from disk at runtime.
  outputFileTracingIncludes: {
    "/api/ticket/**": ["./assets/fonts/*.woff"],
    "/opengraph-image": ["./assets/fonts/*.woff"],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
      { source: "/(ticket|v|admin|find|join)/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
