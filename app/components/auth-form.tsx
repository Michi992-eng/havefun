"use client";

import { useActionState } from "react";
import Link from "next/link";
import { login, signup, type FormState } from "@/app/actions";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const isSignup = mode === "signup";
  const [state, action, pending] = useActionState<FormState, FormData>(isSignup ? signup : login, {});
  const v = state.values ?? {};

  return (
    <form action={action} className="card mx-auto flex w-full max-w-sm flex-col gap-4 p-7">
      <h1 className="title text-3xl">{isSignup ? "Бүртгүүлэх" : "Нэвтрэх"}</h1>
      {isSignup && (
        <>
          <label className="field">Нэр<input name="name" required minLength={2} maxLength={30} defaultValue={v.name} autoComplete="given-name" /></label>
          <label className="field">Анги<input name="grade" required maxLength={4} pattern="(9|10|11|12)-[1-5]" title="Жишээ нь: 10-1" defaultValue={v.grade} placeholder="10-1" /></label>
        </>
      )}
      <label className="field">Нэвтрэх нэр<input name="username" required maxLength={20} defaultValue={v.username} autoCapitalize="none" autoComplete="username" /></label>
      <label className="field">
        Нууц үг
        <input name="password" type="password" required minLength={isSignup ? 8 : undefined} maxLength={100} autoComplete={isSignup ? "new-password" : "current-password"} />
      </label>
      {state.error && <p role="alert" className="text-sm font-medium text-red-700">{state.error}</p>}
      <button className="btn" disabled={pending}>{pending ? "Түр хүлээнэ үү…" : isSignup ? "Бүртгүүлэх" : "Нэвтрэх"}</button>
      <p className="text-center text-sm text-muted">
        {isSignup ? "Бүртгэлтэй юу? " : "Бүртгэлгүй юу? "}
        <Link href={isSignup ? "/login" : "/signup"} className="font-semibold text-rose">{isSignup ? "Нэвтрэх" : "Бүртгүүлэх"}</Link>
      </p>
    </form>
  );
}
