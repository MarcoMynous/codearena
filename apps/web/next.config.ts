import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@codearena/ui",
    "@codearena/billing",
    "@codearena/entitlements",
    "@codearena/game-core",
    "@codearena/auth",
    "@codearena/db",
    "@codearena/sandbox-runner",
  ],
};

export default nextConfig;
