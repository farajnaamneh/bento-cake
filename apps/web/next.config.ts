import type { NextConfig } from "next";

const apiOrigin = process.env.API_INTERNAL_URL || "http://localhost:4000";

const nextConfig: NextConfig = {
  // packages/shared ships TypeScript source, so Next compiles it.
  transpilePackages: ["@bento/shared"],
  // Dev only: let a phone on the home network load dev scripts (HMR, chunks).
  allowedDevOrigins: ["10.*.*.*", "192.168.*.*"],
  // Browser calls to /api/* go to the API server, so they stay same-origin (lib/api.ts).
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiOrigin}/api/:path*` }];
  },
};

export default nextConfig;
