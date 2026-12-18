import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { titleCase } from "@pokemon-explorer/domain";
import { BerryDetail } from "@/features/berries/components/berry-detail";
import { getBerryDetailBySlug } from "@/features/berries/server/catalog";
import { toBerryDetailViewModel } from "@/features/berries/server/berry-detail-view-model";

type PageProps = {
  params: Promise<{ name: string }>;
};

export default async function BerryDetailPage({ params }: PageProps) {
  const { name } = await params;
  const result = await getBerryDetailBySlug(name);

  if (!result) notFound();

  const viewModel = toBerryDetailViewModel(result);
  return <BerryDetail berry={viewModel} />;
}
