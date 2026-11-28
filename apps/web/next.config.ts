import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // packages/shared ships TypeScript source, so Next compiles it.
  transpilePackages: ["@bento/shared"],
  // Dev only: let a phone on the home network load dev scripts (HMR, chunks).
  allowedDevOrigins: ["10.*.*.*", "192.168.*.*"],
  images: {
    // Cake photos from the Stitch prototype. Replaced by our own images later.
    remotePatterns: [{ protocol: "https", hostname: "lh3.googleusercontent.com", pathname: "/aida/**" }],
  },
};

export default nextConfig;
