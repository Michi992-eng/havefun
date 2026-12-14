"use client";

import { useEffect, useRef, useState } from "react";
import type { Clip } from "@/lib/songs";
import type { PlayProps } from "./shell";

const ROUNDS = 6;
// Each step plays more of Apple's preview and is worth fewer points (6 × 150 = 900 at most).
const STEPS = [
  { seconds: 3, points: 150 },
  { seconds: 5, points: 100 },
  { seconds: 10, points: 50 },
];

const shuffle = <T,>(items: T[]) => items.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map(([, v]) => v);

type Question = { answer: Clip; options: string[] };

function makeQuiz(clips: Clip[]): Question[] {
  return shuffle(clips).slice(0, ROUNDS).map((answer) => ({
    answer,
    options: shuffle([answer.title, ...shuffle(clips.filter((c) => c !== answer)).slice(0, 3).map((c) => c.title)]),
  }));
}

export function Song({ onFinish, clips = [] }: PlayProps) {
  const [quiz, setQuiz] = useState<Question[] | null>(null);
  const [round, setRound] = useState(0);
  const [points, setPoints] = useState(0);
  const [step, setStep] = useState(0); // longest step used in this round
  const [canExtend, setCanExtend] = useState(false);
  const [wrong, setWrong] = useState<string[]>([]);
  const [result, setResult] = useState<"won" | "lost" | null>(null);
  const [failed, setFailed] = useState(false);
  const player = useRef<HTMLAudioElement | null>(null);
  const timer = useRef<number>(undefined);

  function stop() {
    window.clearTimeout(timer.current);
    if (player.current) {
      player.current.onplaying = null;
      player.current.pause();
      player.current = null;
    }
  }
  useEffect(() => stop, []);

  /** Plays the first STEPS[index].seconds of a clip; `unlock` offers the next step once it has been heard. */
  function play(clip: Clip, index: number, unlock: boolean) {
    stop();
    setFailed(false);
    const audio = new Audio(clip.preview);
    player.current = audio;
    // Start counting when sound starts, so a slow download does not shorten the clip.
    audio.onplaying = () => {
      audio.onplaying = null;
      timer.current = window.setTimeout(() => {
        audio.pause();
        if (unlock) setCanExtend(true);
      }, STEPS[index].seconds * 1000);
    };
    // AbortError only means we paused it ourselves before it started.
    audio.play().catch((error) => { if (error.name !== "AbortError") setFailed(true); });
  }

  function ask(questions: Question[], index: number) {
    setRound(index);
    setStep(0);
    setCanExtend(false);
    setWrong([]);
    setResult(null);
    play(questions[index].answer, 0, true);
  }

  if (clips.length < 4) {
    return <p role="alert" className="stage">Дуунуудыг ачаалж чадсангүй. Дараа дахин оролдоно уу.</p>;
  }

  if (!quiz) {
    return (
      <div className="stage">
        <button className="btn" onClick={() => { const q = makeQuiz(clips); setQuiz(q); ask(q, 0); }}>Эхлэх</button>
        <p className="text-sm text-muted">Дуугаа нээгээрэй 🔊 3 секунд: 150, 5 секунд: 100, 10 секунд: 50 оноо.</p>
      </div>
    );
  }

  const { answer, options } = quiz[round];
  const done = result !== null;

  function listen(index: number) {
    const reached = Math.max(step, index);
    if (index > step) {
      setStep(index);
      setCanExtend(false);
    }
    play(answer, index, index === reached);
  }

  function choose(title: string) {
    stop();
    if (title === answer.title) {
      setPoints(points + STEPS[step].points);
      setResult("won");
    } else {
      setWrong([...wrong, title]);
      if (step === STEPS.length - 1) setResult("lost");
      else setCanExtend(true);
    }
  }

  return (
    <div className="stage">
      <p className="font-semibold">{round + 1} / {ROUNDS} · {points} оноо</p>
      <div className="flex flex-wrap justify-center gap-2">
        {STEPS.map(({ seconds, points }, i) => (
          <button
            key={seconds}
            className="btn btn-ghost btn-sm"
            disabled={i > step && !(i === step + 1 && canExtend && !done)}
            onClick={() => listen(i)}
          >
            ▶ {seconds} сек <span className="text-xs font-normal">({points})</span>
          </button>
        ))}
      </div>
      <p role="status" className="min-h-6 text-sm text-muted">
        {failed && "Дууг тоглуулж чадсангүй. Дахин дар."}
        {!failed && result === "won" && `Зөв! +${STEPS[step].points} оноо`}
        {!failed && result === "lost" && "Энэ удаа таасангүй."}
        {!failed && !done && wrong.length > 0 && "Буруу байна. Илүү урт сонсоод дахин таа."}
      </p>
      <div className="grid w-full gap-3 sm:grid-cols-2">
        {options.map((title) => (
          <button
            key={title}
            disabled={done || wrong.includes(title)}
            onClick={() => choose(title)}
            className={`cursor-pointer rounded-xl border p-3 font-medium disabled:cursor-default ${
              done && title === answer.title ? "border-green-700 bg-green-100" : wrong.includes(title) ? "border-red-700 bg-red-100" : "border-rose/30 bg-white"
            }`}
          >
            {title}
          </button>
        ))}
      </div>
      {done && (
        <>
          <a href={answer.link} target="_blank" rel="noreferrer" className="text-sm font-semibold text-rose underline">Apple Music дээр сонсох ↗</a>
          <button className="btn" onClick={() => (round + 1 < ROUNDS ? ask(quiz, round + 1) : onFinish(points))}>
            {round + 1 < ROUNDS ? "Дараагийнх" : "Дуусгах"}
          </button>
        </>
      )}
    </div>
  );
}
