import "server-only";
import { getDb } from "./db";
import { GAMES } from "./games";

export type Row = { userId: string; name: string; grade: string; value: number };

const TOP = 10;

async function topFor(slug: string, lowerIsBetter: boolean): Promise<Row[]> {
  const { scores } = await getDb();
  const rows = await scores
    .aggregate<{ userId: { toString(): string }; best: number; user: { name: string; grade: string } }>([
      { $match: { game: slug } },
      { $sort: { best: lowerIsBetter ? 1 : -1, at: 1 } },
      { $limit: TOP },
      { $lookup: { from: "users", localField: "userId", foreignField: "_id", as: "user" } },
      { $unwind: "$user" },
    ])
    .toArray();
  return rows.map((r) => ({ userId: r.userId.toString(), name: r.user.name, grade: r.user.grade, value: r.best }));
}

export async function getLeaderboards() {
  const boards = await Promise.all(GAMES.map(async (game) => ({ game, rows: await topFor(game.slug, game.lowerIsBetter) })));

  // Overall: 1st place in a game earns 10 points, 10th earns 1.
  const totals = new Map<string, Row>();
  for (const { rows } of boards) {
    rows.forEach((row, i) => {
      const total = totals.get(row.userId) ?? { ...row, value: 0 };
      total.value += TOP - i;
      totals.set(row.userId, total);
    });
  }
  const overall = [...totals.values()].sort((a, b) => b.value - a.value).slice(0, TOP);
  return { overall, boards };
}
