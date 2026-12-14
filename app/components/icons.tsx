import { FaArrowPointer, FaBolt, FaBrain, FaCalculator, FaKeyboard, FaMusic } from "react-icons/fa6";

const ICONS = { reaction: FaBolt, typing: FaKeyboard, memory: FaBrain, song: FaMusic, aim: FaArrowPointer, math: FaCalculator };

export function GameBadge({ slug, color }: { slug: string; color: string }) {
  const Icon = ICONS[slug as keyof typeof ICONS];
  return (
    <span className="badge" style={{ background: color }}>
      <Icon aria-hidden />
    </span>
  );
}
