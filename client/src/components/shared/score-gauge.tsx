import { cn } from "@/lib/utils";

const SEGMENTS = [
  { from: 300, to: 649, color: "#f0643c", word: "Poor" },
  { from: 650, to: 699, color: "#f58a3c", word: "Weak" },
  { from: 700, to: 749, color: "#f2b632", word: "Fair" },
  { from: 750, to: 779, color: "#b5d15a", word: "Good" },
  { from: 780, to: 824, color: "#63cf94", word: "Very good" },
  { from: 825, to: 900, color: "#2fbd8a", word: "Excellent" },
];

/** 240 degree dial from 300 to 900. The path is 600 units long, one per score point. */
const ARC = "M 33.4 170 A 100 100 0 1 1 206.6 170";
const angle = (score: number) => -120 + ((score - 300) / 600) * 240;

/** Made for dark panels. */
export function ScoreGauge({ score, className }: { score: number; className?: string }) {
  const { word, color } = SEGMENTS.find((s) => score <= s.to) ?? SEGMENTS.at(-1)!;

  return (
    <div data-private className={cn("relative mx-auto w-full max-w-72", className)} role="img" aria-label={`Credit score ${score}, ${word}`}>
      <svg viewBox="0 0 240 196" className="w-full" aria-hidden>
        {SEGMENTS.map((s) => (
          <path
            key={s.from}
            d={ARC}
            pathLength={600}
            fill="none"
            stroke={s.color}
            strokeWidth={14}
            strokeDasharray={`${s.to - s.from - 4} 600`}
            strokeDashoffset={-(s.from - 300)}
            opacity={score >= s.from ? 1 : 0.22}
          />
        ))}
        <g style={{ transform: `rotate(${angle(score)}deg)`, transformOrigin: "120px 120px", transition: "transform 400ms ease-out" }}>
          <circle cx="120" cy="20" r="12" fill="white" stroke="#0a2f26" strokeWidth="6" />
        </g>
        <text x="36" y="192" textAnchor="middle" className="fill-white/60 text-[11px]">300</text>
        <text x="204" y="192" textAnchor="middle" className="fill-white/60 text-[11px]">900</text>
      </svg>
      <div className="absolute inset-x-0 top-[34%] text-center">
        <p className="text-6xl font-bold tracking-tight tabular-nums">{score}</p>
        <p className="mt-1 inline-flex items-center gap-2 font-medium">
          <span className="size-2.5 rounded-full" style={{ background: color }} aria-hidden />
          {word}
        </p>
      </div>
    </div>
  );
}
