"use server";

import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { redirect } from "next/navigation";
import { ObjectId, MongoServerError } from "mongodb";
import { getDb } from "@/lib/db";
import { createSession, deleteSession } from "@/lib/session";
import { getCurrentUser } from "@/lib/auth";
import { getGame } from "@/lib/games";

export type FormState = { error?: string; values?: Record<string, string> };

const scryptAsync = promisify(scrypt) as (password: string, salt: string, length: number) => Promise<Buffer>;
const MAX_FAILS = 8;
const LOCK_MS = 15 * 60 * 1000;
const DB_ERROR = "Өгөгдлийн сантай холбогдож чадсангүй. Дараа дахин оролдоно уу.";

const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();


export async function signup(_: FormState, form: FormData): Promise<FormState> {
  const values = { name: text(form, "name"), grade: text(form, "grade"), username: text(form, "username").toLowerCase() };
  const password = String(form.get("password") ?? "");
  const fail = (error: string) => ({ error, values });

  if (values.name.length < 2 || values.name.length > 30) return fail("Нэр 2–30 тэмдэгт байна.");
  if (!/^(9|10|11|12)-[1-5]$/.test(values.grade)) return fail("Ангиа 10-1 маягаар оруулна уу (9–12-р анги, зураасны ард 1–5).");
  if (!/^[a-z0-9_.]{3,20}$/.test(values.username)) return fail("Нэвтрэх нэр 3–20 латин үсэг, тоо, _ эсвэл . байна.");
  if (password.length < 8 || password.length > 100) return fail("Нууц үг дор хаяж 8 тэмдэгт байна.");

  let userId: string;
  try {
    const { users } = await getDb();
    const salt = randomBytes(16).toString("hex");
    const passwordHash = (await scryptAsync(password, salt, 64)).toString("hex");
    const result = await users.insertOne({
      ...values,
      salt,
      passwordHash,
      failedLogins: 0,
      lockedUntil: null,
      createdAt: new Date(),
    });
    userId = result.insertedId.toString();
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) return fail("Энэ нэвтрэх нэр бүртгэлтэй байна.");
    console.error(error);
    return fail(DB_ERROR);
  }
  await createSession(userId);
  redirect("/");
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const username = text(form, "username").toLowerCase();
  const password = String(form.get("password") ?? "").slice(0, 100);
  const fail = (error: string) => ({ error, values: { username } });
  const wrong = "Нэвтрэх нэр эсвэл нууц үг буруу байна.";

  let userId: string;
  try {
    const { users } = await getDb();
    const user = await users.findOne({ username });
    if (!user) return fail(wrong);
    if (user.lockedUntil && user.lockedUntil > new Date()) return fail("Хэт олон буруу оролдлого. 15 минутын дараа оролдоно уу.");

    const hash = await scryptAsync(password, user.salt, 64);
    if (!timingSafeEqual(hash, Buffer.from(user.passwordHash, "hex"))) {
      const lock = user.failedLogins + 1 >= MAX_FAILS;
      await users.updateOne(
        { _id: user._id },
        lock ? { $set: { failedLogins: 0, lockedUntil: new Date(Date.now() + LOCK_MS) } } : { $inc: { failedLogins: 1 } },
      );
      return fail(wrong);
    }
    await users.updateOne({ _id: user._id }, { $set: { failedLogins: 0, lockedUntil: null } });
    userId = user._id.toString();
  } catch (error) {
    console.error(error);
    return fail(DB_ERROR);
  }
  await createSession(userId);
  redirect("/");
}

export async function logout() {
  await deleteSession();
  redirect("/");
}

export type SaveResult = { status: "saved" | "kept" | "guest" | "error"; best?: number };

/** Keeps each student's best score per game. */
export async function submitScore(slug: string, value: number): Promise<SaveResult> {
  const user = await getCurrentUser();
  if (!user) return { status: "guest" };
  const game = getGame(slug);
  if (!game || !Number.isInteger(value) || value < game.min || value > game.max) return { status: "error" };

  try {
    const { scores } = await getDb();
    const key = { userId: new ObjectId(user.id), game: game.slug };
    const first = await scores.updateOne(key, { $setOnInsert: { best: value, at: new Date() } }, { upsert: true });
    if (first.upsertedCount) return { status: "saved", best: value };

    const better = await scores.updateOne(
      { ...key, best: game.lowerIsBetter ? { $gt: value } : { $lt: value } },
      { $set: { best: value, at: new Date() } },
    );
    if (better.modifiedCount) return { status: "saved", best: value };
    return { status: "kept", best: (await scores.findOne(key))?.best };
  } catch (error) {
    console.error(error);
    return { status: "error" };
  }
}
