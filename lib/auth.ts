import "server-only";
import { cache } from "react";
import { ObjectId } from "mongodb";
import { getDb } from "./db";
import { readSessionUserId } from "./session";

export type CurrentUser = { id: string; name: string; grade: string; username: string };

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const id = await readSessionUserId();
  if (!id || !ObjectId.isValid(id)) return null;
  try {
    const { users } = await getDb();
    const user = await users.findOne({ _id: new ObjectId(id) });
    return user && { id, name: user.name, grade: user.grade, username: user.username };
  } catch (error) {
    console.error(error);
    return null;
  }
});
