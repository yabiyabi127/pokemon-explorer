import type { NextConfig } from "next";

const pokemonZone = (process.env.POKEMON_ZONE_URL ?? "http://localhost:3001").replace(/\/$/, "");
const berriesZone = (process.env.BERRIES_ZONE_URL ?? "http://localhost:3002").replace(/\/$/, "");

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/pokemon", destination: `${pokemonZone}/pokemon` },
      { source: "/pokemon/:path+", destination: `${pokemonZone}/pokemon/:path+` },
      { source: "/pokemon-static/:path+", destination: `${pokemonZone}/pokemon-static/:path+` },
      { source: "/berries", destination: `${berriesZone}/berries` },
      { source: "/berries/:path+", destination: `${berriesZone}/berries/:path+` },
      { source: "/berries-static/:path+", destination: `${berriesZone}/berries-static/:path+` }
    ];
  },
  transpilePackages: ["@pokemon-explorer/ui"]
};

export default nextConfig;
