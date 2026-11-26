import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // packages/shared ships TypeScript source, so Next compiles it.
  transpilePackages: ["@bento/shared"],
  // Dev only: let a phone on the home network load dev scripts (HMR, chunks).
  allowedDevOrigins: ["10.*.*.*", "192.168.*.*"],
};

export default nextConfig;
