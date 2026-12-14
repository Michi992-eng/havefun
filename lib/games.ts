export type Game = {
  slug: string;
  name: string;
  desc: string;
  how: string;
  color: string;
  unit: string;
  /** true when a smaller score is better (times) */
  lowerIsBetter: boolean;
  /** Server-side sanity limits for a submitted score. */
  min: number;
  max: number;
};

export const GAMES: Game[] = [
  { slug: "reaction", name: "Reaction Test", desc: "Хариу үйлдлийн хурд", how: "Дэлгэц ногоон болмогц дар. 5 удаагийн дунджийг тооцно.", color: "#b85f74", unit: "мс", lowerIsBetter: true, min: 100, max: 5000 },
  { slug: "typing", name: "Typing Race", desc: "Бичих хурд", how: "Өгүүлбэрийг алдаагүй, аль болох хурдан бич.", color: "#a38269", unit: "үг/мин", lowerIsBetter: false, min: 1, max: 220 },
  { slug: "memory", name: "Memory Test", desc: "Ой тогтоолт", how: "Асаж буй нүднүүдийн дарааллыг тогтоож давт.", color: "#ce8590", unit: "алхам", lowerIsBetter: false, min: 1, max: 100 },
  { slug: "song", name: "Guess the Song", desc: "Дуу таах", how: "Дууны хэсгийг сонсоод нэрийг нь таа. Богино сонсож таавал илүү оноо.", color: "#906b7d", unit: "оноо", lowerIsBetter: false, min: 0, max: 900 },
  { slug: "aim", name: "Aim Trainer", desc: "Оновчтой дарах", how: "20 байг аль болох хурдан дар.", color: "#d29d82", unit: "мс/бай", lowerIsBetter: true, min: 120, max: 10000 },
  { slug: "math", name: "Speed Math", desc: "Түргэн бодолт", how: "30 секундэд аль болох олон бодлого бод.", color: "#b98a92", unit: "зөв", lowerIsBetter: false, min: 0, max: 80 },
];

export const getGame = (slug: string) => GAMES.find((g) => g.slug === slug);
