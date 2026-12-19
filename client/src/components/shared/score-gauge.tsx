import { cn } from "@/lib/utils";

const SEGMENTS = [
  { from: 300, to: 649, color: "#e4574b", word: "Poor" },
  { from: 650, to: 699, color: "#f07c3a", word: "Weak" },
  { from: 700, to: 749, color: "#f2a900", word: "Fair" },
  { from: 750, to: 779, color: "#9ccc3c", word: "Good" },
  { from: 780, to: 824, color: "#4cc46a", word: "Very good" },
  { from: 825, to: 900, color: "#19b98a", word: "Excellent" },
];

/** 240 degree dial from 300 to 900. The path is 600 units long, one per score point. */
const ARC = "M 33.4 170 A 100 100 0 1 1 206.6 170";
const angle = (score: number) => -120 + ((score - 300) / 600) * 240;

export function ScoreGauge({ score, className }: { score: number; className?: string }) {
  const word = SEGMENTS.find((s) => score <= s.to)?.word ?? "Excellent";

  return (
    <div className={cn("relative mx-auto w-full max-w-72", className)} role="img" aria-label={`Credit score ${score}, ${word}`}>
      <svg viewBox="0 0 240 190" className="w-full" aria-hidden>
        {SEGMENTS.map((s) => (
          <path
            key={s.from}
            d={ARC}
            pathLength={600}
            fill="none"
            stroke={s.color}
            strokeWidth={16}
            strokeDasharray={`${s.to - s.from - 3} 600`}
            strokeDashoffset={-(s.from - 300)}
            opacity={score >= s.from ? 1 : 0.28}
          />
        ))}
        <g style={{ transform: `rotate(${angle(score)}deg)`, transformOrigin: "120px 120px", transition: "transform 400ms ease-out" }}>
          <circle cx="120" cy="20" r="11" fill="white" stroke="#14213d" strokeWidth="5" />
        </g>
      </svg>
      <div className="absolute inset-x-0 top-[38%] text-center">
        <p className="font-heading text-6xl font-bold tabular-nums">{score}</p>
        <p className="text-sm opacity-70">{word}</p>
      </div>
    </div>
  );
}
