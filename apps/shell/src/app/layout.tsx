import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { SiteFooter, SiteHeader } from "@pokemon-explorer/ui";

export const metadata: Metadata = {
  title: {
    default: "Pokémon Explorer | Discover, Collect, Explore",
    template: "%s | Pokémon Explorer"
  },
  description: "A thoughtfully built explorer for Pokémon and berries, powered by PokéAPI.",
  applicationName: "Pokémon Explorer"
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <SiteHeader active="home" />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
