import { useId, useState, type CSSProperties } from "react";

export interface NumberFieldProps {
  label: string;
  /** Wert in den gerade angezeigten Einheiten. */
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
  /** Überschreibt die große Anzeige (z. B. 5'11" statt 70.5). */
  display?: string;
  hint?: string;
  onChange: (value: number) => void;
}

export function NumberField({
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  display,
  hint,
  onChange,
}: NumberFieldProps) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;

  const commit = (raw: string) => {
    const parsed = Number(raw.replace(",", "."));
    if (!Number.isFinite(parsed)) return;
    onChange(Math.min(max, Math.max(min, parsed)));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-end justify-between gap-3">
        <label
          htmlFor={id}
          className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground"
        >
          {label}
        </label>
        <p className="flex items-baseline gap-1.5">
          <span className="font-display text-3xl leading-none font-semibold tabular-nums text-foreground">
            {display ?? value}
          </span>
          <span className="text-sm font-medium text-muted-foreground">{unit}</span>
        </p>
      </div>

      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        style={{ "--fill": `${pct}%` } as CSSProperties}
      />

      <div className="flex items-center justify-between gap-3">
        <input
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          aria-label={`${label} als Zahl`}
          value={draft ?? String(value)}
          onChange={(event) => {
            setDraft(event.target.value);
            commit(event.target.value);
          }}
          onBlur={() => setDraft(null)}
          className="w-24 rounded-lg border border-input bg-background px-2.5 py-1.5 text-right text-sm font-medium tabular-nums text-foreground outline-none transition focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
        />
        {hint ? <p className="text-right text-xs text-muted-foreground">{hint}</p> : null}
      </div>
    </div>
  );
}
