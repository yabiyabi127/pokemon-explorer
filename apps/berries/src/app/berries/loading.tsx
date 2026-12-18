import { Container } from "@pokemon-explorer/ui";

export default function Loading() {
  return (
    <Container className="py-16">
      <div className="h-8 w-44 animate-pulse rounded-lg bg-slate-200" />
      <div className="mt-4 h-14 w-72 animate-pulse rounded-xl bg-slate-200" />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => <div key={index} className="h-64 animate-pulse rounded-3xl border border-slate-200 bg-white" />)}
      </div>
    </Container>
  );
}
