"use client";

import { useState, useTransition, type ComponentType } from "react";
import Link from "next/link";
import { submitScore, type SaveResult } from "@/app/actions";
import { getGame } from "@/lib/games";
import type { Clip } from "@/lib/songs";
import { Reaction } from "./reaction";
import { Typing } from "./typing";
import { Memory } from "./memory";
import { Song } from "./song";
import { Aim } from "./aim";
import { SpeedMath } from "./math";

export type PlayProps = { onFinish: (score: number) => void; clips?: Clip[] };

const PLAY: Record<string, ComponentType<PlayProps>> = { reaction: Reaction, typing: Typing, memory: Memory, song: Song, aim: Aim, math: SpeedMath };

export function GameShell({ slug, clips }: { slug: string; clips?: Clip[] }) {
  const game = getGame(slug)!;
  const Play = PLAY[slug];
  const [run, setRun] = useState(0);
  const [score, setScore] = useState<number | null>(null);
  const [result, setResult] = useState<SaveResult | null>(null);
  const [saving, startSaving] = useTransition();

  function finish(value: number) {
    setScore(value);
    setResult(null);
    startSaving(async () => {
      try {
        setResult(await submitScore(slug, value));
      } catch {
        setResult({ status: "error" });
      }
    });
  }

  if (score === null) {
    return (
      <div className="card overflow-hidden">
        <Play key={run} onFinish={finish} clips={clips} />
      </div>
    );
  }

  return (
    <div className="card stage">
      <p className="title text-5xl">{score} <span className="text-2xl">{game.unit}</span></p>
      <p role="status" className="min-h-6 text-muted">
        {saving && "Хадгалж байна…"}
        {!saving && result?.status === "saved" && "Шинэ дээд амжилт! Хадгаллаа."}
        {!saving && result?.status === "kept" && `Таны дээд амжилт: ${result.best} ${game.unit}`}
        {!saving && result?.status === "error" && "Оноог хадгалж чадсангүй."}
        {!saving && result?.status === "guest" && <>Оноогоо самбарт үлдээхийн тулд <Link href="/login" className="font-semibold text-rose">нэвтэрнэ үү</Link>.</>}
      </p>
      <div className="flex gap-3">
        <button className="btn" onClick={() => { setScore(null); setRun(run + 1); }}>Дахин тоглох</button>
        <Link href="/leaderboard" className="btn btn-ghost">Тэргүүлэгчид</Link>
      </div>
    </div>
  );
}
