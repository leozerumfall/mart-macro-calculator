import { describe, expect, it } from "vitest";

import { cmToIn, feetInches, inToCm, kgToLb, lbToKg, roundTo } from "@/lib/units";

describe("units", () => {
  it("rechnet kg und lb hin und her", () => {
    expect(kgToLb(80)).toBeCloseTo(176.37, 2);
    expect(lbToKg(176.37)).toBeCloseTo(80, 2);
  });

  it("rechnet cm und Zoll hin und her", () => {
    expect(cmToIn(180)).toBeCloseTo(70.87, 2);
    expect(inToCm(70)).toBeCloseTo(177.8, 1);
  });

  it("zeigt Groessen in Fuss und Zoll", () => {
    expect(feetInches(180)).toBe(`5'11"`);
    expect(feetInches(152.4)).toBe(`5'0"`);
  });

  it("rundet auf eine Schrittweite", () => {
    expect(roundTo(176.37, 1)).toBe(176);
    expect(roundTo(176.37, 0.5)).toBe(176.5);
  });
});
