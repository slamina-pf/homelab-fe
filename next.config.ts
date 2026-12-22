import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  experimental: {
    // Profile pictures go through a Server Action (AVATAR_MAX_BYTES = 10 MiB, plus the
    // multipart envelope). Both limits default lower: 1 MB for actions, 10 MB buffered by
    // the proxy (src/proxy.ts runs on page routes, where actions are posted).
    serverActions: { bodySizeLimit: "12mb" },
    proxyClientMaxBodySize: "12mb",
  },
  partialPrefetching: true,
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
