import { cn } from "@/lib/utils";

export interface ChoiceOption {
  value: string;
  label: string;
  hint?: string;
  meta?: string;
}

export interface ChoiceGroupProps {
  label: string;
  options: readonly ChoiceOption[];
  value: string;
  onChange: (value: string) => void;
  layout?: "pill" | "grid" | "list";
  columns?: 2 | 3;
  disabled?: boolean;
}

export function ChoiceGroup({
  label,
  options,
  value,
  onChange,
  layout = "pill",
  columns = 3,
  disabled = false,
}: ChoiceGroupProps) {
  const groupClass =
    layout === "pill"
      ? "inline-flex flex-wrap gap-1 rounded-full border border-border bg-secondary p-1"
      : layout === "grid"
        ? cn(
            "grid gap-2",
            columns === 2 ? "grid-cols-2" : "grid-cols-1 sm:grid-cols-3",
          )
        : "flex flex-col gap-2";

  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-2">
      <legend className="mb-2 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </legend>

      <div role="group" aria-label={label} className={groupClass}>
        {options.map((option) => {
          const active = option.value === value;

          if (layout === "pill") {
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => onChange(option.value)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-secondary-foreground hover:bg-background/70",
                )}
              >
                {option.label}
              </button>
            );
          }

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={cn(
                "rounded-xl border px-3.5 py-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                layout === "list" && "flex items-center justify-between gap-3",
                active
                  ? "border-primary bg-primary/12 shadow-card"
                  : "border-border bg-card hover:border-foreground/30",
              )}
            >
              <span className="min-w-0">
                <span
                  className={cn(
                    "block text-sm font-semibold",
                    active ? "text-foreground" : "text-foreground/85",
                  )}
                >
                  {option.label}
                </span>
                {option.hint ? (
                  <span className="mt-0.5 block text-xs text-muted-foreground">{option.hint}</span>
                ) : null}
              </span>
              {option.meta ? (
                <span
                  className={cn(
                    "shrink-0 font-display text-sm font-semibold tabular-nums",
                    active ? "text-primary-foreground" : "text-muted-foreground",
                  )}
                >
                  {option.meta}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
