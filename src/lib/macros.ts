export type Sex = "m" | "w" | "d";
export type Goal = "lose" | "maintain" | "gain";
export type ActivityId = "sitzend" | "leicht" | "moderat" | "hoch" | "extrem";

export interface SexOption {
  id: Sex;
  label: string;
}

export const SEXES: readonly SexOption[] = [
  { id: "m", label: "männlich" },
  { id: "w", label: "weiblich" },
  { id: "d", label: "divers" },
];

export interface ActivityOption {
  id: ActivityId;
  label: string;
  hint: string;
  factor: number;
}

export const ACTIVITY_LEVELS: readonly ActivityOption[] = [
  { id: "sitzend", label: "Sitzend", hint: "Büroalltag, kaum Sport", factor: 1.4 },
  { id: "leicht", label: "Leicht aktiv", hint: "1–3× Bewegung pro Woche", factor: 1.6 },
  { id: "moderat", label: "Moderat aktiv", hint: "3–5× Training pro Woche", factor: 1.75 },
  { id: "hoch", label: "Sehr aktiv", hint: "6–7× Training pro Woche", factor: 1.9 },
  { id: "extrem", label: "Extrem aktiv", hint: "Körperliche Arbeit + täglich Training", factor: 2.1 },
];

export interface GoalOption {
  id: Goal;
  label: string;
  hint: string;
  adjust: number;
}

export const GOALS: readonly GoalOption[] = [
  { id: "lose", label: "Abnehmen", hint: "−20 % Kalorien", adjust: -0.2 },
  { id: "maintain", label: "Halten", hint: "Gewicht stabil", adjust: 0 },
  { id: "gain", label: "Zunehmen", hint: "+12 % Kalorien", adjust: 0.12 },
];

export const AGE_MIN = 0;
export const AGE_MAX = 100;
export const WEIGHT_MIN = 2;
export const WEIGHT_MAX = 250;
export const HEIGHT_MIN = 40;
export const HEIGHT_MAX = 230;
export const FINE_TUNE_MIN = -500;
export const FINE_TUNE_MAX = 500;
/** Feinregler für Minderjährige: höchstens ±150 kcal. */
export const MINOR_FINE_TUNE_MAX = 150;

export interface MacroInput {
  weightKg: number;
  heightCm: number;
  ageYears: number;
  sex: Sex;
  activity: ActivityId;
  goal: Goal;
  fineTuneKcal: number;
}

export interface MacroResult {
  bmr: number;
  tdee: number;
  targetKcal: number;
  deltaKcal: number;
  proteinG: number;
  fatG: number;
  carbsG: number;
  proteinKcal: number;
  fatKcal: number;
  carbsKcal: number;
  proteinPct: number;
  fatPct: number;
  carbsPct: number;
  proteinPerKg: number;
  waterMl: number;
  flooredAtBmr: boolean;
  isMinor: boolean;
  /** Wirksam gewordene Zielkorrektur des gewählten Ziels. */
  goalAdjust: number;
  fineTuneLimit: number;
  formula: string;
}

const PROTEIN_PER_KG: Record<Goal, number> = {
  lose: 2.2,
  maintain: 1.6,
  gain: 1.8,
};

const MINOR_PROTEIN_PER_KG = 1.4;
const FAT_SHARE = 0.27;
const MIN_CARB_SHARE = 0.1;
const KCAL_PER_PROTEIN = 4;
const KCAL_PER_CARB = 4;
const KCAL_PER_FAT = 9;
const WATER_ML_PER_KG = 33;

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function activityFactor(id: ActivityId): number {
  const level = ACTIVITY_LEVELS.find((entry) => entry.id === id);
  return level ? level.factor : 1.4;
}

/** Schofield (1985, nur Gewicht) Ruheumsatz in kcal/Tag für Kinder und Jugendliche. */
function bmrMinor(weightKg: number, ageYears: number, sex: Sex): number {
  const male =
    ageYears < 3
      ? 59.512 * weightKg - 30.4
      : ageYears < 10
        ? 22.706 * weightKg + 504.3
        : 17.686 * weightKg + 658.2;
  const female =
    ageYears < 3
      ? 58.317 * weightKg - 31.1
      : ageYears < 10
        ? 20.315 * weightKg + 485.9
        : 13.384 * weightKg + 692.6;

  if (sex === "d") return (male + female) / 2;
  return sex === "m" ? male : female;
}

/** Mifflin-St Jeor Ruheumsatz für Erwachsene. */
function bmrAdult(weightKg: number, heightCm: number, ageYears: number, sex: Sex): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * ageYears;
  const male = base + 5;
  const female = base - 161;

  if (sex === "d") return (male + female) / 2;
  return sex === "m" ? male : female;
}

function formulaLabel(ageYears: number): string {
  if (ageYears < 3) return "Schofield 0–3 Jahre (FAO/WHO/UNU)";
  if (ageYears < 10) return "Schofield 3–9 Jahre (FAO/WHO/UNU)";
  if (ageYears < 18) return "Schofield 10–17 Jahre (FAO/WHO/UNU)";
  return "Mifflin-St Jeor";
}

export function computeMacros(input: MacroInput): MacroResult {
  const weightKg = clamp(input.weightKg, WEIGHT_MIN, WEIGHT_MAX);
  const heightCm = clamp(input.heightCm, HEIGHT_MIN, HEIGHT_MAX);
  const ageYears = clamp(input.ageYears, AGE_MIN, AGE_MAX);
  const isMinor = ageYears < 18;
  const goal: Goal = input.goal;

  const bmr = isMinor
    ? bmrMinor(weightKg, ageYears, input.sex)
    : bmrAdult(weightKg, heightCm, ageYears, input.sex);

  const tdee = bmr * activityFactor(input.activity);
  const goalOption = GOALS.find((entry) => entry.id === goal);
  const adjust = goalOption?.adjust ?? 0;
  const fineTuneLimit = isMinor ? MINOR_FINE_TUNE_MAX : FINE_TUNE_MAX;
  const fineTune = clamp(input.fineTuneKcal, -fineTuneLimit, fineTuneLimit);

  const wanted = tdee * (1 + adjust) + fineTune;
  const flooredAtBmr = wanted < bmr;
  const targetKcal = Math.max(wanted, bmr);

  const proteinPerKg = isMinor ? MINOR_PROTEIN_PER_KG : (PROTEIN_PER_KG[goal] ?? 1.6);
  const proteinG = proteinPerKg * weightKg;
  const proteinKcal = proteinG * KCAL_PER_PROTEIN;

  const maxFatKcal = Math.max(0, targetKcal - proteinKcal - targetKcal * MIN_CARB_SHARE);
  const fatKcal = Math.min(targetKcal * FAT_SHARE, maxFatKcal);
  const carbsKcal = Math.max(0, targetKcal - proteinKcal - fatKcal);

  const fatG = fatKcal / KCAL_PER_FAT;
  const carbsG = carbsKcal / KCAL_PER_CARB;

  const pct = (kcal: number) => (targetKcal > 0 ? (kcal / targetKcal) * 100 : 0);

  return {
    bmr,
    tdee,
    targetKcal,
    deltaKcal: targetKcal - tdee,
    proteinG,
    fatG,
    carbsG,
    proteinKcal,
    fatKcal,
    carbsKcal,
    proteinPct: pct(proteinKcal),
    fatPct: pct(fatKcal),
    carbsPct: pct(carbsKcal),
    proteinPerKg,
    waterMl: weightKg * WATER_ML_PER_KG,
    flooredAtBmr,
    isMinor,
    goalAdjust: adjust,
    fineTuneLimit,
    formula: formulaLabel(ageYears),
  };
}
