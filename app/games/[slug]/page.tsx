import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GAMES, getGame } from "@/lib/games";
import { getClips } from "@/lib/songs";
import { GameBadge } from "@/app/components/icons";
import { GameShell } from "../play/shell";

export function generateStaticParams() {
  return GAMES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/games/[slug]">): Promise<Metadata> {
  return { title: getGame((await params).slug)?.name };
}

export default async function Page({ params }: PageProps<"/games/[slug]">) {
  const game = getGame((await params).slug);
  if (!game) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/" className="text-sm text-muted">← Бүх тоглоом</Link>
      <div className="my-5 flex items-center gap-4">
        <GameBadge slug={game.slug} color={game.color} />
        <div>
          <h1 className="title text-3xl">{game.name}</h1>
          <p className="text-muted">{game.how}</p>
        </div>
      </div>
      <GameShell key={game.slug} slug={game.slug} clips={game.slug === "song" ? await getClips() : undefined} />
    </div>
  );
}
