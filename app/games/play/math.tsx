"use client";

import { useEffect, useRef, useState } from "react";
import type { PlayProps } from "./shell";

const SECONDS = 30;

function question() {
  const int = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
  const kind = int(0, 2);
  if (kind === 2) {
    const a = int(2, 9), b = int(2, 9);
    return { text: `${a} × ${b}`, answer: a * b };
  }
  const a = int(5, 60), b = int(2, 40);
  return kind === 0 ? { text: `${a} + ${b}`, answer: a + b } : { text: `${Math.max(a, b)} − ${Math.min(a, b)}`, answer: Math.abs(a - b) };
}

export function SpeedMath({ onFinish }: PlayProps) {
  const [current, setCurrent] = useState<ReturnType<typeof question> | null>(null);
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(SECONDS);
  const deadline = useRef(0);
  const running = current !== null;

  useEffect(() => {
    if (!running) return;
    const tick = window.setInterval(() => setLeft(Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000))), 200);
    return () => window.clearInterval(tick);
  }, [running]);

  useEffect(() => {
    if (left === 0) onFinish(Math.min(score, 80));
    // Finish once, when the clock reaches zero.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left === 0]);

  if (!current) {
    return (
      <div className="stage">
        <button className="btn" onClick={() => { deadline.current = Date.now() + SECONDS * 1000; setCurrent(question()); }}>Эхлэх</button>
      </div>
    );
  }

  function change(value: string) {
    if (Date.now() >= deadline.current) return;
    const digits = value.replace(/\D/g, "").slice(0, 3);
    if (digits !== "" && Number(digits) === current!.answer) {
      setScore(score + 1);
      setCurrent(question());
      setInput("");
    } else setInput(digits);
  }

  return (
    <div className="stage">
      <p className="font-semibold">⏱ {left}с · {score} зөв</p>
      <p className="title text-6xl">{current.text}</p>
      <input className="input w-40 text-center text-2xl" inputMode="numeric" autoFocus value={input} onChange={(e) => change(e.target.value)} aria-label="Хариу" />
      <button className="text-sm text-muted underline" onClick={() => { setCurrent(question()); setInput(""); }}>Алгасах</button>
    </div>
  );
}
