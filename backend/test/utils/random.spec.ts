import { clamp, roundTo } from "../../src/utils/math.js";
import { SeededRandom } from "../../src/utils/random.js";

const draws = (random: SeededRandom, count: number) =>
  Array.from({ length: count }, () => random.next());

describe("SeededRandom", () => {
  it("gives the same sequence for the same seed", () => {
    expect(draws(new SeededRandom(7), 50)).toEqual(
      draws(new SeededRandom(7), 50),
    );
    expect(draws(new SeededRandom(8), 50)).not.toEqual(
      draws(new SeededRandom(7), 50),
    );
  });

  it("draws uniform numbers between 0 and 1", () => {
    const values = draws(new SeededRandom(1), 10_000);
    expect(values.every((value) => value >= 0 && value < 1)).toBe(true);
  });

  it("follows the requested normal distribution", () => {
    const random = new SeededRandom(1);
    const values = Array.from({ length: 10_000 }, () => random.gaussian(10, 2));
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
    const variance =
      values.reduce((sum, value) => sum + (value - mean) ** 2, 0) /
      values.length;
    expect(mean).toBeCloseTo(10, 1);
    expect(Math.sqrt(variance)).toBeCloseTo(2, 1);
  });

  it("samples distinct items, favoring heavier ones", () => {
    const random = new SeededRandom(1);
    const items = ["light", "medium", "heavy"];
    const weights: Record<string, number> = { light: 1, medium: 5, heavy: 50 };
    let heavyFirst = 0;
    for (let run = 0; run < 1000; run++) {
      const sample = random.sampleWeighted(items, (item) => weights[item], 2);
      expect(new Set(sample).size).toBe(2);
      if (sample[0] === "heavy") heavyFirst++;
    }
    expect(heavyFirst).toBeGreaterThan(800);
  });
});

describe("math helpers", () => {
  it("rounds to a step without float artifacts", () => {
    expect(roundTo(2.866, 0.01)).toBe(2.87);
    expect(roundTo(7.26, 0.5)).toBe(7.5);
    expect(roundTo(762, 5)).toBe(760);
  });

  it("clamps into bounds", () => {
    expect(clamp(12, 0, 9)).toBe(9);
    expect(clamp(-1, 0, 9)).toBe(0);
  });
});
