import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Container } from "@pokemon-explorer/ui";
import { CustomBerryForm } from "@/features/berries/components/custom-berry-form";

export const metadata: Metadata = { title: "Add Custom Berry" };

export default function NewBerryPage() {
  return (
    <main className="pb-16">
      <Container className="max-w-4xl pt-12 sm:pt-16">
        <Link href="/berries" className="text-sm font-bold text-slate-500 hover:text-rose-700">← Back to Berries Library</Link>
        <div className="mt-8">
          <Badge tone="success">Community collection</Badge>
          <h1 className="page-title">Create a berry</h1>
          <p className="page-description">Design an original berry. Define its growth properties, flavor profile and effect, then save it to the shared collection.</p>
        </div>
        <div className="mt-8"><CustomBerryForm /></div>
      </Container>
    </main>
  );
}
