import Link from "next/link";
import { GAMES } from "@/lib/games";
import { GameBadge } from "./components/icons";

export default function Home() {
  return (
    <>
      <h1 className="title text-3xl sm:text-4xl">Сургуулийн тоглоомууд</h1>
      <p className="mt-2 mb-8 text-muted">Тоглож, ангийнхантайгаа өрсөлдөж, тэргүүлэгчдийн самбарт нэрээ үлдээгээрэй.</p>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {GAMES.map((game) => (
          <li key={game.slug}>
            <Link href={`/games/${game.slug}`} className="card flex h-full items-center gap-4 p-6 transition hover:-translate-y-1">
              <GameBadge slug={game.slug} color={game.color} />
              <span>
                <span className="block font-serif text-xl font-bold">{game.name}</span>
                <span className="text-muted">{game.desc}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
