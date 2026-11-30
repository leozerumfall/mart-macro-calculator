import { cn } from "@/lib/utils";

export type MacroTone = "protein" | "carbs" | "fat";

const TONES: Record<MacroTone, { bar: string; dot: string }> = {
  protein: { bar: "bg-protein", dot: "bg-protein" },
  carbs: { bar: "bg-carbs", dot: "bg-carbs" },
  fat: { bar: "bg-fat", dot: "bg-fat" },
};

export interface MacroCardProps {
  tone: MacroTone;
  label: string;
  /** bereits formatierter Wert, z. B. "128" */
  grams: string;
  kcal: string;
  pct: number;
}

export function MacroCard({ tone, label, grams, kcal, pct }: MacroCardProps) {
  const classes = TONES[tone];

  return (
    <div className="rounded-2xl border border-border bg-background/60 p-4">
      <p className="flex items-center gap-2 text-[0.66rem] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
        <span className={cn("h-2 w-2 shrink-0 rounded-full", classes.dot)} />
        {label}
      </p>

      <div className="mt-2.5 flex items-baseline justify-between gap-2">
        <p className="flex items-baseline gap-1">
          <span className="font-display text-3xl leading-none font-semibold tabular-nums text-foreground">
            {grams}
          </span>
          <span className="text-sm font-medium text-muted-foreground">g</span>
        </p>
        <span className="shrink-0 whitespace-nowrap text-xs font-medium tabular-nums text-muted-foreground">
          {Math.round(pct)} %
        </span>
      </div>

      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className={cn("h-full rounded-full transition-[width] duration-300", classes.bar)}
          style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
        />
      </div>

      <p className="mt-2 text-xs tabular-nums text-muted-foreground">{kcal} kcal</p>
    </div>
  );
}
