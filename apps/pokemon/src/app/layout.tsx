import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { SiteFooter, SiteHeader } from "@pokemon-explorer/ui";
import { QueryProvider } from "./query-provider";

export const metadata: Metadata = {
  title: { default: "Pokémon Library", template: "%s | Pokémon Explorer" },
  description: "Browse Pokémon, inspect their abilities and stats, and create your own custom entries."
};

export default function PokemonLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <QueryProvider>
          <SiteHeader active="pokemon" />
          {children}
          <SiteFooter />
        </QueryProvider>
      </body>
    </html>
  );
}
