"use client";

import { useRef, useState } from "react";
import type { PlayProps } from "./shell";

const TEXTS = [
  "Өнөөдөр бид сургуулийнхаа номын санд цугларч, шинэ төслийнхөө талаар удаан ярилцлаа.",
  "Найз нөхөд маань сагсан бөмбөгийн тэмцээнд орохоор өдөр бүр хичээлийн дараа бэлтгэл хийдэг.",
  "Ном унших нь бидний мэдлэгийг тэлж, бодох чадварыг хөгжүүлдэг сайхан дадал юм.",
  "Өвлийн амралтаар гэр бүлээрээ хөдөө явж, цагаан цасан дунд морь унахыг хүсэж байна.",
];

export function Typing({ onFinish }: PlayProps) {
  const [target, setTarget] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const start = useRef(0);

  if (target === null) {
    return (
      <div className="stage">
        <button className="btn" onClick={() => setTarget(TEXTS[Math.floor(Math.random() * TEXTS.length)])}>Эхлэх</button>
        <p className="text-sm text-muted">Монгол (кирилл) гараар бичнэ.</p>
      </div>
    );
  }

  function change(value: string) {
    // One change can add only a little text; bigger jumps are paste or autofill.
    if (value.length - typed.length > 2) return;
    if (!start.current) start.current = performance.now();
    setTyped(value);
    if (value === target) {
      const minutes = (performance.now() - start.current) / 60000;
      onFinish(Math.round(value.length / 5 / minutes));
    }
  }

  return (
    <div className="stage">
      <p className="text-left text-xl leading-relaxed select-none">
        {[...target].map((char, i) => (
          <span key={i} className={i >= typed.length ? "text-muted" : typed[i] === char ? "text-green-700" : "bg-red-200 text-red-800"}>{char}</span>
        ))}
      </p>
      <textarea
        className="input w-full"
        rows={3}
        autoFocus
        value={typed}
        maxLength={target.length}
        onChange={(e) => change(e.target.value)}
        onPaste={(e) => e.preventDefault()}
        onDrop={(e) => e.preventDefault()}
        aria-label="Өгүүлбэрийг энд бич"
        spellCheck={false}
        autoCorrect="off"
        autoCapitalize="off"
      />
    </div>
  );
}
