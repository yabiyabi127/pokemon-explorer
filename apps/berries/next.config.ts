import type { NextConfig } from "next";

const appOrigin = process.env.APP_ORIGIN ?? "http://localhost:3000";

const nextConfig: NextConfig = {
  assetPrefix: "/berries-static",
  images: {
    remotePatterns: [{ protocol: "https", hostname: "raw.githubusercontent.com" }]
  },
  transpilePackages: [
    "@pokemon-explorer/api-client",
    "@pokemon-explorer/contracts",
    "@pokemon-explorer/database",
    "@pokemon-explorer/domain",
    "@pokemon-explorer/pokeapi",
    "@pokemon-explorer/ui"
  ],
  experimental: {
    serverActions: {
      allowedOrigins: [new URL(appOrigin).host]
    }
  }
};

export default nextConfig;
