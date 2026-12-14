import "server-only";
import { setServers } from "node:dns";
import { MongoClient, type ObjectId } from "mongodb";

export type UserDoc = {
  username: string;
  name: string;
  grade: string;
  salt: string;
  passwordHash: string;
  failedLogins: number;
  lockedUntil: Date | null;
  createdAt: Date;
};

export type ScoreDoc = { userId: ObjectId; game: string; best: number; at: Date };

const cache = globalThis as unknown as { mongo?: Promise<MongoClient> };

async function connect() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set. Add it to .env.local");
  // Some networks (e.g. phone hotspots) send DNS replies Node can't read, which breaks mongodb+srv://.
  if (process.env.DNS_SERVERS) setServers(process.env.DNS_SERVERS.split(","));
  const client = await new MongoClient(uri, { serverSelectionTimeoutMS: 5000 }).connect();
  const db = client.db(process.env.MONGODB_DB || "matching");
  await Promise.all([
    db.collection("users").createIndex({ username: 1 }, { unique: true }),
    db.collection("scores").createIndex({ userId: 1, game: 1 }, { unique: true }),
    db.collection("scores").createIndex({ game: 1, best: 1 }),
  ]);
  return client;
}

export async function getDb() {
  cache.mongo ??= connect().catch((error) => {
    cache.mongo = undefined; // retry on the next request
    throw error;
  });
  const db = (await cache.mongo).db(process.env.MONGODB_DB || "matching");
  return {
    users: db.collection<UserDoc>("users"),
    scores: db.collection<ScoreDoc>("scores"),
  };
}
