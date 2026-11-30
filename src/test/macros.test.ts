import { describe, expect, it } from "vitest";

import {
  ACTIVITY_LEVELS,
  activityFactor,
  computeMacros,
  type ActivityId,
  type Goal,
  type Sex,
} from "@/lib/macros";

const ADULT = {
  weightKg: 80,
  heightCm: 180,
  ageYears: 30,
  sex: "m" as Sex,
  activity: "sitzend" as ActivityId,
  goal: "maintain" as Goal,
  fineTuneKcal: 0,
};

describe("computeMacros", () => {
  it("nutzt Mifflin-St Jeor fuer Erwachsene", () => {
    const result = computeMacros(ADULT);

    // 10*80 + 6.25*180 - 5*30 + 5 = 1780
    expect(result.bmr).toBeCloseTo(1780, 6);
    expect(result.formula).toBe("Mifflin-St Jeor");
    expect(result.tdee).toBeCloseTo(1780 * 1.4, 6);
  });

  it("haelt bei 80 kg / 180 cm / 30 J. / sitzend 128 g Protein vor", () => {
    const result = computeMacros(ADULT);

    expect(result.targetKcal).toBeCloseTo(2492, 6);
    expect(result.proteinG).toBeCloseTo(128, 6);
    expect(result.fatG).toBeCloseTo((2492 * 0.27) / 9, 6);
    expect(result.carbsG).toBeCloseTo((2492 - 128 * 4 - 2492 * 0.27) / 4, 6);
    expect(result.waterMl).toBeCloseTo(80 * 33, 6);
  });

  it("rechnet die Makro-Prozente gegen die Zielkalorien", () => {
    const result = computeMacros(ADULT);

    expect(result.proteinPct + result.fatPct + result.carbsPct).toBeCloseTo(100, 6);
  });

  it("nutzt Schofield fuer Kinder und Jugendliche", () => {
    const boy = computeMacros({ ...ADULT, ageYears: 10, weightKg: 30, sex: "m" });
    // 17.686*30 + 658.2 = 1188.78
    expect(boy.bmr).toBeCloseTo(1188.78, 6);
    expect(boy.formula).toBe("Schofield 10–17 Jahre (FAO/WHO/UNU)");

    const toddler = computeMacros({ ...ADULT, ageYears: 2, weightKg: 12, sex: "m" });
    // 59.512*12 - 30.4 = 683.744
    expect(toddler.bmr).toBeCloseTo(683.744, 6);
    expect(toddler.formula).toBe("Schofield 0–3 Jahre (FAO/WHO/UNU)");

    const girl = computeMacros({ ...ADULT, ageYears: 5, weightKg: 20, sex: "w" });
    // 20.315*20 + 485.9 = 892.2
    expect(girl.bmr).toBeCloseTo(892.2, 6);
    expect(girl.formula).toBe("Schofield 3–9 Jahre (FAO/WHO/UNU)");
  });

  it("rechnet fuer Minderjaehrige mit denselben Zielkorrekturen wie fuer Erwachsene", () => {
    const minor = { ...ADULT, ageYears: 12, weightKg: 45, sex: "m" as Sex };

    // Schofield 10-18: 17.686*45 + 658.2 = 1454.07, sitzend x1.4 = 2035.698
    const lose = computeMacros({ ...minor, goal: "lose" });
    expect(lose.isMinor).toBe(true);
    expect(lose.tdee).toBeCloseTo(2035.698, 6);
    expect(lose.goalAdjust).toBeCloseTo(-0.2, 6);
    expect(lose.targetKcal).toBeCloseTo(2035.698 * 0.8, 6);
    expect(lose.flooredAtBmr).toBe(false);

    const gain = computeMacros({ ...minor, goal: "gain" });
    expect(gain.goalAdjust).toBeCloseTo(0.12, 6);
    expect(gain.targetKcal).toBeCloseTo(2035.698 * 1.12, 6);

    const maintain = computeMacros({ ...minor, goal: "maintain" });
    expect(maintain.targetKcal).toBeCloseTo(2035.698, 6);

    expect(lose.proteinPerKg).toBeCloseTo(1.4, 6);
  });

  it("begrenzt den Feinregler von Minderjaehrigen auf 150 kcal", () => {
    const result = computeMacros({
      ...ADULT,
      ageYears: 12,
      weightKg: 45,
      sex: "m",
      goal: "lose",
      fineTuneKcal: -300,
    });

    expect(result.fineTuneLimit).toBe(150);
    expect(result.targetKcal).toBeCloseTo(2035.698 * 0.8 - 150, 6);
  });

  it("geht bei Minderjaehrigen nie unter den Grundumsatz", () => {
    const result = computeMacros({
      ...ADULT,
      ageYears: 2,
      weightKg: 8,
      sex: "m",
      goal: "lose",
      fineTuneKcal: -150,
    });

    // Schofield 0-3: 59.512*8 - 30.4 = 445.696
    expect(result.flooredAtBmr).toBe(true);
    expect(result.targetKcal).toBeCloseTo(445.696, 6);
    expect(result.carbsG).toBeGreaterThanOrEqual(0);
    expect(result.fatG).toBeGreaterThan(0);
  });

  it("geht nie unter den Grundumsatz", () => {
    const result = computeMacros({ ...ADULT, goal: "lose", fineTuneKcal: -500 });

    expect(result.flooredAtBmr).toBe(true);
    expect(result.targetKcal).toBeCloseTo(result.bmr, 6);
    expect(result.proteinG).toBeGreaterThan(0);
    expect(result.carbsG).toBeGreaterThanOrEqual(0);
  });

  it("mixt bei divers den Ruheumsatz", () => {
    const male = computeMacros(ADULT).bmr;
    const female = computeMacros({ ...ADULT, sex: "w" }).bmr;
    const divers = computeMacros({ ...ADULT, sex: "d" }).bmr;

    expect(divers).toBeCloseTo((male + female) / 2, 6);
  });

  it("ordnet jedem Bewegungslevel einen Faktor zu", () => {
    expect(activityFactor("extrem")).toBeGreaterThan(activityFactor("sitzend"));
    expect(ACTIVITY_LEVELS).toHaveLength(5);
  });
});
