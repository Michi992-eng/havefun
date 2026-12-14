"use client";

import { useEffect, useRef, useState } from "react";
import type { PlayProps } from "./shell";

const ROUNDS = 5;
type Phase = "idle" | "wait" | "go" | "early" | "hit";

export function Reaction({ onFinish }: PlayProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [times, setTimes] = useState<number[]>([]);
  const timer = useRef<number>(undefined);
  const start = useRef(0);

  // Also runs when the page is hidden by navigation, so no stale timer can fire.
  useEffect(() => () => {
    window.clearTimeout(timer.current);
    setPhase((p) => (p === "wait" || p === "go" ? "idle" : p));
  }, []);

  function press() {
    if (phase === "wait") {
      window.clearTimeout(timer.current);
      setPhase("early");
    } else if (phase === "go") {
      const next = [...times, Math.round(performance.now() - start.current)];
      setTimes(next);
      setPhase("hit");
      if (next.length === ROUNDS) onFinish(Math.round(next.reduce((a, b) => a + b) / ROUNDS));
    } else {
      setPhase("wait");
      timer.current = window.setTimeout(() => {
        start.current = performance.now();
        setPhase("go");
      }, 1200 + Math.random() * 2800);
    }
  }

  const color = { idle: "", wait: "bg-red-700 text-white", go: "bg-green-600 text-white", early: "", hit: "" }[phase];
  const message = {
    idle: "Эхлэхийн тулд дар",
    wait: "Хүлээ…",
    go: "ДАР!",
    early: "Эрт дарлаа! Дахин дар",
    hit: `${times.at(-1)} мс · үргэлжлүүлэхийн тулд дар`,
  }[phase];

  return (
    <button
      className={`stage w-full cursor-pointer select-none touch-manipulation ${color}`}
      onPointerDown={press}
      onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); press(); } }}
    >
      <span className="text-3xl font-bold">{message}</span>
      <span>{times.length} / {ROUNDS}</span>
    </button>
  );
}
