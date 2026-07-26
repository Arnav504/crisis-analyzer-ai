import { describe, expect, it } from "vitest";
import {
  DEFAULT_PARAMS,
  SCENARIO_PRESETS,
  buildExplanation,
  clampScore,
  computeAiScore,
  computeDriverBreakdown,
  computeSpillover,
  getPresetById,
  scoreScenario,
} from "./scoring";

const sampleIncident = {
  baselineRisk: 48,
  economicSpillover: 14.2,
  vectors: [
    { name: "Decision speed", baseline: 40, ai: 82 },
    { name: "Misattribution", baseline: 30, ai: 64 },
    { name: "Escalation latency", baseline: 55, ai: 78 },
    { name: "Public signaling", baseline: 35, ai: 58 },
    { name: "Allied coupling", baseline: 50, ai: 70 },
  ],
};

describe("clampScore", () => {
  it("clamps below and above bounds", () => {
    expect(clampScore(-5)).toBe(0);
    expect(clampScore(150)).toBe(100);
    expect(clampScore(42)).toBe(42);
  });
});

describe("computeAiScore", () => {
  it("never falls below baseline", () => {
    const score = computeAiScore(60, {
      ...DEFAULT_PARAMS,
      humanOversight: 100,
      detectionSpeed: 0,
      modelConfidence: 0,
      falsePositiveRisk: 0,
      attributionUncertainty: 0,
      economicDependency: 0,
    });
    expect(score).toBeGreaterThanOrEqual(60);
  });

  it("matches the known default-parameter formula for baseline 48", () => {
    // 48 + 55*0.12 + 65*0.18 + 40*0.20 + 50*(-0.22) + 45*0.15 + 60*0.15
    // = 48 + 6.6 + 11.7 + 8 - 11 + 6.75 + 9 = 79.05 → round 79
    expect(computeAiScore(48, DEFAULT_PARAMS)).toBe(79);
  });

  it("raises score under false-positive cascade conditions", () => {
    const cascade = getPresetById("false-positive-cascade")!;
    const balanced = computeAiScore(48, DEFAULT_PARAMS);
    const stressed = computeAiScore(48, cascade.params);
    expect(stressed).toBeGreaterThan(balanced);
  });

  it("lowers score under strong human-on-the-loop vs cascade", () => {
    const cascade = getPresetById("false-positive-cascade")!;
    const oversight = getPresetById("strong-human-loop")!;
    expect(computeAiScore(48, oversight.params)).toBeLessThan(computeAiScore(48, cascade.params));
  });
});

describe("computeSpillover", () => {
  it("scales base spillover with dependency and false positives", () => {
    const low = computeSpillover(10, {
      ...DEFAULT_PARAMS,
      economicDependency: 10,
      falsePositiveRisk: 10,
      modelConfidence: 10,
      attributionUncertainty: 10,
      humanOversight: 90,
    });
    const high = computeSpillover(10, {
      ...DEFAULT_PARAMS,
      economicDependency: 90,
      falsePositiveRisk: 90,
      modelConfidence: 90,
      attributionUncertainty: 90,
      humanOversight: 10,
    });
    expect(high.totalSpillover).toBeGreaterThan(low.totalSpillover);
    expect(high.spilloverEnergy).toBeGreaterThan(0);
    expect(high.spilloverTrade).toBeGreaterThan(0);
    expect(high.spilloverStability).toBeGreaterThan(0);
  });
});

describe("computeDriverBreakdown", () => {
  it("returns six drivers and negative oversight contribution", () => {
    const drivers = computeDriverBreakdown(DEFAULT_PARAMS);
    expect(drivers).toHaveLength(6);
    const oversight = drivers.find((d) => d.name === "Human oversight");
    expect(oversight?.contribution).toBeLessThan(0);
  });
});

describe("buildExplanation", () => {
  it("mentions false-positive risk when elevated", () => {
    const text = buildExplanation(40, 70, {
      ...DEFAULT_PARAMS,
      falsePositiveRisk: 80,
    });
    expect(text).toContain("false-positive");
    expect(text).toContain("70");
    expect(text).toContain("40");
  });

  it("falls back to neutral wording when no thresholds fire", () => {
    const text = buildExplanation(50, 55, {
      detectionSpeed: 40,
      modelConfidence: 40,
      falsePositiveRisk: 20,
      humanOversight: 60,
      attributionUncertainty: 30,
      economicDependency: 40,
    });
    expect(text).toContain("neutral risk delta");
  });
});

describe("scoreScenario", () => {
  it("assembles a complete result for the sample incident", () => {
    const result = scoreScenario(sampleIncident, DEFAULT_PARAMS);
    expect(result.baselineScore).toBe(48);
    expect(result.aiScore).toBe(79);
    expect(result.delta).toBe(31);
    expect(result.comparisonData).toHaveLength(5);
    expect(result.driverBreakdown).toHaveLength(6);
    expect(result.explanation.length).toBeGreaterThan(40);
    expect(result.spilloverEnergy).toBeGreaterThan(0);
  });
});

describe("SCENARIO_PRESETS", () => {
  it("includes the three cyber-relevant demo presets", () => {
    const ids = SCENARIO_PRESETS.map((p) => p.id);
    expect(ids).toContain("false-positive-cascade");
    expect(ids).toContain("strong-human-loop");
    expect(ids).toContain("attribution-fog");
  });

  it("keeps all parameter values in 0–100", () => {
    for (const preset of SCENARIO_PRESETS) {
      for (const value of Object.values(preset.params)) {
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThanOrEqual(100);
      }
    }
  });
});
