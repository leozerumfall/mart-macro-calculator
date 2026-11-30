import { Link, createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { ChoiceGroup, type ChoiceOption } from "@/components/ChoiceGroup";
import { MacroCard } from "@/components/MacroCard";
import { MacroRing } from "@/components/MacroRing";
import { NumberField } from "@/components/NumberField";
import {
  ACTIVITY_LEVELS,
  AGE_MAX,
  AGE_MIN,
  GOALS,
  HEIGHT_MAX,
  HEIGHT_MIN,
  SEXES,
  WEIGHT_MAX,
  WEIGHT_MIN,
  computeMacros,
  type ActivityId,
  type Goal,
  type Sex,
} from "@/lib/macros";
import { cmToIn, feetInches, inToCm, kgToLb, lbToKg, roundTo, type Units } from "@/lib/units";

const nf0 = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });

const UNIT_OPTIONS: readonly ChoiceOption[] = [
  { value: "metric", label: "kg / cm" },
  { value: "imperial", label: "lb / in" },
];

const MEAL_OPTIONS: readonly ChoiceOption[] = [
  { value: "2", label: "2" },
  { value: "3", label: "3" },
  { value: "4", label: "4" },
  { value: "5", label: "5" },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Makro-Rechner – Kalorien & Makronährstoffe berechnen" },
      {
        name: "description",
        content:
          "Kalorien, Protein, Kohlenhydrate und Fett aus Gewicht, Größe, Alter (0–100) und Bewegungslevel – mit Ziel Abnehmen, Halten oder Zunehmen.",
      },
      { property: "og:title", content: "Makro-Rechner – Kalorien & Makronährstoffe" },
      {
        property: "og:description",
        content:
          "Grundumsatz, Gesamtbedarf und Makro-Verteilung in Sekunden – nach Gewicht, Größe, Alter und Bewegung.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MacroCalculator,
});

function MacroCalculator() {
  const [units, setUnits] = useState<Units>("metric");
  const [weightKg, setWeightKg] = useState(80);
  const [heightCm, setHeightCm] = useState(180);
  const [ageYears, setAgeYears] = useState(32);
  const [sex, setSex] = useState<Sex>("m");
  const [activity, setActivity] = useState<ActivityId>("moderat");
  const [goal, setGoal] = useState<Goal>("maintain");
  const [fineTuneKcal, setFineTuneKcal] = useState(0);
  const [meals, setMeals] = useState(3);
  const [copied, setCopied] = useState(false);

  const result = useMemo(
    () => computeMacros({ weightKg, heightCm, ageYears, sex, activity, goal, fineTuneKcal }),
    [weightKg, heightCm, ageYears, sex, activity, goal, fineTuneKcal],
  );

  const metric = units === "metric";
  const weightValue = metric ? roundTo(weightKg, 0.5) : roundTo(kgToLb(weightKg), 0.5);
  const heightValue = metric ? roundTo(heightCm, 1) : roundTo(cmToIn(heightCm), 0.5);

  const fineTuneLimit = result.fineTuneLimit;
  const fineTuneValue = Math.min(fineTuneLimit, Math.max(-fineTuneLimit, fineTuneKcal));

  const sexOptions: ChoiceOption[] = SEXES.map((entry) => ({
    value: entry.id,
    label: entry.label,
  }));

  const activityOptions: ChoiceOption[] = ACTIVITY_LEVELS.map((entry) => ({
    value: entry.id,
    label: entry.label,
    hint: entry.hint,
    meta: `×${nf1.format(entry.factor)}`,
  }));

  const goalOptions: ChoiceOption[] = GOALS.map((entry) => ({
    value: entry.id,
    label: entry.label,
    hint: entry.hint,
  }));

  const delta = result.deltaKcal;
  const deltaText =
    Math.abs(delta) < 1
      ? "Entspricht genau deinem Gesamtbedarf."
      : `${delta > 0 ? "+" : "−"}${nf0.format(Math.abs(delta))} kcal gegenüber dem Gesamtbedarf.`;

  const summary = [
    `Makro-Ziel: ${nf0.format(result.targetKcal)} kcal/Tag`,
    `Protein ${nf0.format(result.proteinG)} g · Kohlenhydrate ${nf0.format(result.carbsG)} g · Fett ${nf0.format(result.fatG)} g`,
    `Grundumsatz ${nf0.format(result.bmr)} kcal · Gesamtbedarf ${nf0.format(result.tdee)} kcal`,
  ].join("\n");

  const copySummary = async () => {
    if (!navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="paper min-h-screen">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-8 sm:px-8 sm:py-12">
        <header className="flex flex-wrap items-end justify-between gap-6">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Makro-Rechner
            </p>
            <h1 className="mt-3 max-w-xl font-display text-4xl leading-[1.04] font-semibold tracking-tight text-foreground sm:text-5xl">
              Kalorien &amp; Makros in drei Slidern.
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
              Gewicht, Größe, Alter und Bewegung – du bekommst Grundumsatz, Gesamtbedarf und die
              Verteilung auf Protein, Kohlenhydrate und Fett.
            </p>
          </div>

          <div className="shrink-0">
            <ChoiceGroup
              label="Einheiten"
              layout="pill"
              options={UNIT_OPTIONS}
              value={units}
              onChange={(value) => setUnits(value === "imperial" ? "imperial" : "metric")}
            />
          </div>
        </header>

        <main className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <section className="space-y-7 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-7">
            <div className="space-y-5">
              <h2 className="font-display text-lg font-semibold text-foreground">Körperdaten</h2>

              <NumberField
                label="Gewicht"
                value={weightValue}
                min={metric ? WEIGHT_MIN : roundTo(kgToLb(WEIGHT_MIN), 0.5)}
                max={metric ? WEIGHT_MAX : roundTo(kgToLb(WEIGHT_MAX), 0.5)}
                step={0.5}
                unit={metric ? "kg" : "lb"}
                hint={metric ? `${nf0.format(kgToLb(weightKg))} lb` : `${nf0.format(weightKg)} kg`}
                onChange={(value) => setWeightKg(metric ? value : lbToKg(value))}
              />

              <NumberField
                label="Größe"
                value={heightValue}
                min={metric ? HEIGHT_MIN : roundTo(cmToIn(HEIGHT_MIN), 0.5)}
                max={metric ? HEIGHT_MAX : roundTo(cmToIn(HEIGHT_MAX), 0.5)}
                step={0.5}
                unit={metric ? "cm" : "in"}
                display={metric ? String(heightValue) : feetInches(heightCm)}
                hint={metric ? feetInches(heightCm) : `${nf0.format(heightCm)} cm`}
                onChange={(value) => setHeightCm(metric ? value : inToCm(value))}
              />

              <NumberField
                label="Alter"
                value={ageYears}
                min={AGE_MIN}
                max={AGE_MAX}
                step={1}
                unit="Jahre"
                hint={result.isMinor ? "unter 18 – Wachstum" : "18–100 Jahre"}
                onChange={setAgeYears}
              />

              <ChoiceGroup
                label="Geschlecht"
                layout="pill"
                options={sexOptions}
                value={sex}
                onChange={(value) => setSex(value === "w" ? "w" : value === "d" ? "d" : "m")}
              />
            </div>

            <div className="space-y-3 border-t border-dashed border-border pt-6">
              <h2 className="font-display text-lg font-semibold text-foreground">Bewegung</h2>
              <ChoiceGroup
                label="Wie aktiv bist du im Alltag?"
                layout="list"
                options={activityOptions}
                value={activity}
                onChange={(value) => {
                  const match = ACTIVITY_LEVELS.find((entry) => entry.id === value);
                  if (match) setActivity(match.id);
                }}
              />
            </div>

            <div className="space-y-4 border-t border-dashed border-border pt-6">
              <h2 className="font-display text-lg font-semibold text-foreground">Ziel</h2>

              <ChoiceGroup
                label="Was soll passieren?"
                layout="grid"
                options={goalOptions}
                value={goal}
                onChange={(value) => {
                  if (value === "lose" || value === "gain" || value === "maintain") {
                    setGoal(value);
                  }
                }}
              />

              {result.isMinor ? (
                <p className="rounded-xl border border-border bg-secondary/60 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
                  Unter 18 gilt dieselbe Zielkorrektur wie bei Erwachsenen – zusätzlich aber
                  Feinregler nur bis ±{nf0.format(fineTuneLimit)} kcal und nie unter den
                  Grundumsatz. Ab- und Zunehmen bitte nur mit fachlicher Begleitung.
                </p>
              ) : null}

              <NumberField
                label="Feinregler"
                value={fineTuneValue}
                min={-fineTuneLimit}
                max={fineTuneLimit}
                step={result.isMinor ? 10 : 25}
                unit="kcal"
                hint={`Zusätzlich zum Ziel, nie unter den Grundumsatz · max ±${nf0.format(fineTuneLimit)} kcal`}
                onChange={setFineTuneKcal}
              />

              <ChoiceGroup
                label="Mahlzeiten pro Tag"
                layout="pill"
                options={MEAL_OPTIONS}
                value={String(meals)}
                onChange={(value) => setMeals(Number(value))}
              />
            </div>
          </section>

          <section className="space-y-4">
            <div className="rounded-3xl border border-border bg-card p-5 shadow-lift sm:p-7">
              <div className="grid items-center gap-6 sm:grid-cols-[minmax(0,1fr)_auto]">
                <div className="min-w-0">
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    Tagesziel
                  </p>
                  <p className="mt-2 flex items-baseline gap-2">
                    <span className="font-display text-6xl leading-none font-semibold tabular-nums text-foreground">
                      {nf0.format(result.targetKcal)}
                    </span>
                    <span className="text-sm font-medium text-muted-foreground">kcal / Tag</span>
                  </p>
                  <p className="mt-3 text-sm font-medium text-foreground">{deltaText}</p>

                  <dl className="mt-5 space-y-2 text-sm">
                    <div className="flex items-baseline justify-between gap-4 border-b border-dashed border-border pb-2">
                      <dt className="text-muted-foreground">Grundumsatz</dt>
                      <dd className="font-medium tabular-nums">{nf0.format(result.bmr)} kcal</dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4 border-b border-dashed border-border pb-2">
                      <dt className="text-muted-foreground">Gesamtbedarf</dt>
                      <dd className="font-medium tabular-nums">{nf0.format(result.tdee)} kcal</dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-muted-foreground">Protein</dt>
                      <dd className="font-medium tabular-nums">
                        {nf1.format(result.proteinPerKg)} g / kg
                      </dd>
                    </div>
                  </dl>
                </div>

                <MacroRing
                  proteinPct={result.proteinPct}
                  carbsPct={result.carbsPct}
                  fatPct={result.fatPct}
                >
                  <span className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    Verteilung
                  </span>
                  <span className="mt-1 font-display text-2xl font-semibold tabular-nums text-foreground">
                    {Math.round(result.proteinPct)}
                    <span className="text-sm text-muted-foreground">/</span>
                    {Math.round(result.carbsPct)}
                    <span className="text-sm text-muted-foreground">/</span>
                    {Math.round(result.fatPct)}
                  </span>
                  <span className="mt-1 text-[0.62rem] uppercase tracking-[0.14em] text-muted-foreground">
                    P · KH · F
                  </span>
                </MacroRing>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <MacroCard
                  tone="protein"
                  label="Protein"
                  grams={nf0.format(result.proteinG)}
                  kcal={nf0.format(result.proteinKcal)}
                  pct={result.proteinPct}
                />
                <MacroCard
                  tone="carbs"
                  label="Kohlenhydrate"
                  grams={nf0.format(result.carbsG)}
                  kcal={nf0.format(result.carbsKcal)}
                  pct={result.carbsPct}
                />
                <MacroCard
                  tone="fat"
                  label="Fett"
                  grams={nf0.format(result.fatG)}
                  kcal={nf0.format(result.fatKcal)}
                  pct={result.fatPct}
                />
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-border bg-background/60 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Pro Mahlzeit
                  </p>
                  <p className="mt-2 font-display text-lg font-semibold tabular-nums text-foreground">
                    {nf0.format(result.proteinG / meals)} g P ·{" "}
                    {nf0.format(result.carbsG / meals)} g KH ·{" "}
                    {nf0.format(result.fatG / meals)} g F
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    bei {meals} Mahlzeiten · {nf0.format(result.targetKcal / meals)} kcal
                  </p>
                </div>
                <div className="rounded-2xl border border-border bg-background/60 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Wasser
                  </p>
                  <p className="mt-2 font-display text-lg font-semibold tabular-nums text-foreground">
                    {nf1.format(result.waterMl / 1000)} l / Tag
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    33 ml je kg Körpergewicht
                  </p>
                </div>
              </div>

              {result.flooredAtBmr ? (
                <p className="mt-4 rounded-xl border border-accent/45 bg-accent/12 px-3.5 py-2.5 text-xs leading-relaxed text-foreground">
                  Der Zielwert liegt am Grundumsatz ({nf0.format(result.bmr)} kcal). Tiefer solltest
                  du nicht gehen – das bremst den Stoffwechsel und kostet Muskelmasse.
                </p>
              ) : null}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Ruheumsatz nach {result.formula}. Richtwerte, keine medizinische Beratung.
                </p>
                <button
                  type="button"
                  onClick={copySummary}
                  className="rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-foreground/35 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  {copied ? "Kopiert ✓" : "Zusammenfassung kopieren"}
                </button>
              </div>

              <Link
                to="/next"
                className="mt-4 flex w-full items-center justify-center rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                Weiter →
              </Link>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
