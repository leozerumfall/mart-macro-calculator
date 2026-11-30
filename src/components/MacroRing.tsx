import type { ReactNode } from "react";

export interface MacroRingProps {
  proteinPct: number;
  carbsPct: number;
  fatPct: number;
  children?: ReactNode;
}

const RADIUS = 78;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GAP = 7;

export function MacroRing({ proteinPct, carbsPct, fatPct, children }: MacroRingProps) {
  const segments = [
    { pct: proteinPct, className: "stroke-protein" },
    { pct: carbsPct, className: "stroke-carbs" },
    { pct: fatPct, className: "stroke-fat" },
  ];

  let offset = 0;

  return (
    <div className="relative mx-auto h-52 w-52">
      <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle
          cx="100"
          cy="100"
          r={RADIUS}
          fill="none"
          strokeWidth="20"
          className="stroke-secondary"
        />
        {segments.map((segment, index) => {
          const full = (Math.max(0, Math.min(100, segment.pct)) / 100) * CIRCUMFERENCE;
          const length = Math.max(0, full - GAP);
          const dashOffset = -offset;
          offset += full;

          return (
            <circle
              key={index}
              cx="100"
              cy="100"
              r={RADIUS}
              fill="none"
              strokeWidth="20"
              strokeLinecap="round"
              strokeDasharray={`${length} ${CIRCUMFERENCE - length}`}
              strokeDashoffset={dashOffset}
              className={segment.className}
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {children}
      </div>
    </div>
  );
}
