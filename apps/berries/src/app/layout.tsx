import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { SiteFooter, SiteHeader } from "@pokemon-explorer/ui";
import { QueryProvider } from "./query-provider";

export const metadata: Metadata = {
  title: { default: "Berries Library", template: "%s | Pokémon Explorer" },
  description: "Explore berry properties, flavors, growth characteristics and effects."
};

export default function BerriesLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <QueryProvider>
          <SiteHeader active="berries" />
          {children}
          <SiteFooter />
        </QueryProvider>
      </body>
    </html>
  );
}
