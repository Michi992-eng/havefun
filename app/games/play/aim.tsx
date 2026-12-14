"use client";

import { useRef, useState } from "react";
import type { PlayProps } from "./shell";

const TARGETS = 20;
const randomSpot = () => ({ left: `${8 + Math.random() * 84}%`, top: `${8 + Math.random() * 84}%` });

export function Aim({ onFinish }: PlayProps) {
  const [hits, setHits] = useState(0);
  const [spot, setSpot] = useState({ left: "50%", top: "50%" });
  const start = useRef(0);

  // The first click starts the clock; the next TARGETS clicks are timed.
  function hit() {
    if (hits === 0) start.current = performance.now();
    if (hits === TARGETS) return onFinish(Math.round((performance.now() - start.current) / TARGETS));
    setHits(hits + 1);
    setSpot(randomSpot());
  }

  return (
    <div className="p-4">
      <p className="text-center font-semibold">{hits ? `${TARGETS - hits + 1} бай үлдлээ` : "Байг дарж эхэл"}</p>
      <div className="relative h-96 select-none">
        <button
          aria-label="Бай"
          onPointerDown={hit}
          className="absolute size-14 -translate-x-1/2 -translate-y-1/2 cursor-crosshair touch-manipulation rounded-full bg-[radial-gradient(circle,#fff_15%,#b85f74_17%,#b85f74_40%,#fff_42%,#fff_58%,#b85f74_60%)]"
          style={spot}
        />
      </div>
    </div>
  );
}
