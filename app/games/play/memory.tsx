"use client";

import { useEffect, useState } from "react";
import type { PlayProps } from "./shell";

const randomCell = () => Math.floor(Math.random() * 9);

export function Memory({ onFinish }: PlayProps) {
  const [sequence, setSequence] = useState<number[]>([]);
  const [showing, setShowing] = useState(false);
  const [lit, setLit] = useState<number | null>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!showing) return;
    const timers = sequence.flatMap((cell, i) => [
      window.setTimeout(() => setLit(cell), 600 + i * 600),
      window.setTimeout(() => setLit(null), 600 + i * 600 + 380),
    ]);
    timers.push(window.setTimeout(() => setShowing(false), 600 + sequence.length * 600));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [showing, sequence]);

  function nextRound(previous: number[]) {
    setSequence([...previous, randomCell()]);
    setStep(0);
    setShowing(true);
  }

  function press(cell: number) {
    if (cell !== sequence[step]) return onFinish(Math.max(1, sequence.length - 1));
    if (step + 1 < sequence.length) return setStep(step + 1);
    if (sequence.length === 100) return onFinish(100);
    nextRound(sequence);
  }

  if (!sequence.length) {
    return (
      <div className="stage">
        <button className="btn" onClick={() => nextRound([])}>Эхлэх</button>
      </div>
    );
  }

  return (
    <div className="stage">
      <p role="status" className="font-semibold">{showing ? "Ажигла…" : "Одоо давт"} · {sequence.length}-р үе</p>
      <div className="grid w-64 grid-cols-3 gap-3">
        {Array.from({ length: 9 }, (_, cell) => (
          <button
            key={cell}
            aria-label={`Нүд ${cell + 1}`}
            disabled={showing}
            onClick={() => press(cell)}
            className={`aspect-square cursor-pointer touch-manipulation rounded-2xl transition-colors active:bg-rose disabled:cursor-default ${lit === cell ? "bg-rose" : "bg-rose/15"}`}
          />
        ))}
      </div>
    </div>
  );
}
