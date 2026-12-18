import { ButtonLink, Container } from "@pokemon-explorer/ui";

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <p className="section-label">404 / Not found</p>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-950">This Pokémon is missing.</h1>
      <p className="mt-3 text-sm text-slate-500">The entry may not exist, or it may have been removed.</p>
      <ButtonLink href="/pokemon" className="mt-7">Back to Pokémon Library</ButtonLink>
    </Container>
  );
}
