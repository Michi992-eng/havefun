import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { getLeaderboards, type Row } from "@/lib/leaderboard";

export const metadata: Metadata = { title: "Тэргүүлэгчид" };

function Board({ rows, unit, me }: { rows: Row[]; unit: string; me?: string }) {
  if (!rows.length) return <p className="text-sm text-muted">Одоогоор оноо алга. Эхнийх нь болоорой!</p>;
  return (
    <ol className="text-sm">
      {rows.map((row, i) => (
        <li key={row.userId} className={`flex items-center gap-3 rounded-lg px-2 py-1.5 ${row.userId === me ? "bg-rose/10 font-semibold" : ""}`}>
          <span className="w-6 text-center">{["🥇", "🥈", "🥉"][i] ?? i + 1}</span>
          <span className="min-w-0 flex-1 truncate">{row.name} <span className="text-muted">{row.grade}</span></span>
          <span className="tabular-nums">{row.value} {unit}</span>
        </li>
      ))}
    </ol>
  );
}

async function Boards() {
  await connection(); // always read fresh scores
  const me = (await getCurrentUser())?.id;
  const data = await getLeaderboards().catch((error) => {
    console.error(error);
    return null;
  });
  if (!data) return <p role="alert" className="card p-6">Өгөгдлийн сантай холбогдож чадсангүй.</p>;

  return (
    <>
      <section className="card mb-6 p-6">
        <h2 className="title mb-1 text-2xl">Нийт чансаа</h2>
        <p className="mb-3 text-sm text-muted">Тоглоом бүрт 1-р байр 10 оноо, 10-р байр 1 оноо.</p>
        <Board rows={data.overall} unit="оноо" me={me} />
      </section>
      <div className="grid gap-5 md:grid-cols-2">
        {data.boards.map(({ game, rows }) => (
          <section key={game.slug} className="card p-6">
            <h2 className="title mb-3 text-xl">
              <Link href={`/games/${game.slug}`}>{game.name}</Link>
            </h2>
            <Board rows={rows} unit={game.unit} me={me} />
          </section>
        ))}
      </div>
    </>
  );
}

export default function Page() {
  return (
    <>
      <h1 className="title mb-6 text-3xl">Тэргүүлэгчдийн самбар</h1>
      <Suspense fallback={<p className="text-muted">Ачаалж байна…</p>}>
        <Boards />
      </Suspense>
    </>
  );
}
