import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The app is almost entirely dynamic (live capacity, per-token tickets, admin),
  // so Cache Components would only add Suspense boilerplate. Opt out explicitly.
  cacheComponents: false,
  partialPrefetching: false,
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
