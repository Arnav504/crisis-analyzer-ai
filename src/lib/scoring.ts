/**
 * Pure escalation scoring for the Scenario Simulator.
 * Weights and formulas are illustrative — see /methods for limitations.
 */

export interface ScenarioParams {
  detectionSpeed: number;
  modelConfidence: number;
  falsePositiveRisk: number;
  humanOversight: number;
  attributionUncertainty: number;
  economicDependency: number;
}

export interface EscalationVector {
  name: string;
  baseline: number;
  ai: number;
}

export interface ScoreIncidentInput {
  baselineRisk: number;
  economicSpillover: number;
  vectors: EscalationVector[];
}

export interface DriverContribution {
  name: string;
  contribution: number;
}

export interface ScenarioScoreResult {
  baselineScore: number;
  aiScore: number;
  delta: number;
  spilloverEnergy: number;
  spilloverTrade: number;
  spilloverStability: number;
  totalSpillover: number;
  explanation: string;
  driverBreakdown: DriverContribution[];
  comparisonData: EscalationVector[];
}

/** Weights sum to ~1.0 so deltas stay in a credible range. Oversight reduces risk. */
export const SCORE_WEIGHTS = {
  detection: 0.12,
  confidence: 0.18,
  falsePos: 0.2,
  oversight: -0.22,
  attribution: 0.15,
  dependency: 0.15,
} as const;

export const DEFAULT_PARAMS: ScenarioParams = {
  detectionSpeed: 55,
  modelConfidence: 65,
  falsePositiveRisk: 40,
  humanOversight: 50,
  attributionUncertainty: 45,
  economicDependency: 60,
};

export interface ScenarioPreset {
  id: string;
  label: string;
  description: string;
  /** Preferred cyber-relevant anchor when available */
  preferredIncidentId?: string;
  params: ScenarioParams;
}

export const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: "balanced",
    label: "Balanced baseline",
    description: "Neutral mid-range parameters for a clean starting comparison.",
    params: { ...DEFAULT_PARAMS },
  },
  {
    id: "false-positive-cascade",
    label: "False-positive cascade",
    description:
      "High alert noise + weak oversight — classic classifier / SOC overload failure mode.",
    preferredIncidentId: "INC-2399",
    params: {
      detectionSpeed: 78,
      modelConfidence: 82,
      falsePositiveRisk: 85,
      humanOversight: 22,
      attributionUncertainty: 55,
      economicDependency: 50,
    },
  },
  {
    id: "strong-human-loop",
    label: "Strong human-on-the-loop",
    description:
      "Meaningful review before action — dampens autonomous escalation even under pressure.",
    preferredIncidentId: "INC-2399",
    params: {
      detectionSpeed: 60,
      modelConfidence: 55,
      falsePositiveRisk: 30,
      humanOversight: 88,
      attributionUncertainty: 35,
      economicDependency: 45,
    },
  },
  {
    id: "attribution-fog",
    label: "Attribution fog",
    description:
      "Ambiguous actor + AI-generated narratives — prolongs deterrent ambiguity (cable sabotage).",
    preferredIncidentId: "INC-2118",
    params: {
      detectionSpeed: 70,
      modelConfidence: 75,
      falsePositiveRisk: 55,
      humanOversight: 40,
      attributionUncertainty: 90,
      economicDependency: 65,
    },
  },
];

export function clampScore(value: number, min = 0, max = 100): number {
  return Math.min(max, Math.max(min, value));
}

export function computeAiScore(baselineRisk: number, params: ScenarioParams): number {
  const {
    detectionSpeed,
    modelConfidence,
    falsePositiveRisk,
    humanOversight,
    attributionUncertainty,
    economicDependency,
  } = params;

  const rawAi =
    baselineRisk +
    detectionSpeed * SCORE_WEIGHTS.detection +
    modelConfidence * SCORE_WEIGHTS.confidence +
    falsePositiveRisk * SCORE_WEIGHTS.falsePos +
    humanOversight * SCORE_WEIGHTS.oversight +
    attributionUncertainty * SCORE_WEIGHTS.attribution +
    economicDependency * SCORE_WEIGHTS.dependency;

  return clampScore(Math.max(baselineRisk, Math.round(rawAi)));
}

export function computeDriverBreakdown(params: ScenarioParams): DriverContribution[] {
  return [
    {
      name: "Detection speed",
      contribution: Math.round(params.detectionSpeed * SCORE_WEIGHTS.detection),
    },
    {
      name: "Model confidence",
      contribution: Math.round(params.modelConfidence * SCORE_WEIGHTS.confidence),
    },
    {
      name: "False positive",
      contribution: Math.round(params.falsePositiveRisk * SCORE_WEIGHTS.falsePos),
    },
    {
      name: "Attribution",
      contribution: Math.round(params.attributionUncertainty * SCORE_WEIGHTS.attribution),
    },
    {
      name: "Econ. dependency",
      contribution: Math.round(params.economicDependency * SCORE_WEIGHTS.dependency),
    },
    {
      name: "Human oversight",
      contribution: Math.round(params.humanOversight * SCORE_WEIGHTS.oversight),
    },
  ];
}

export function computeSpillover(
  baseSpillover: number,
  params: ScenarioParams,
): {
  totalSpillover: number;
  spilloverEnergy: number;
  spilloverTrade: number;
  spilloverStability: number;
} {
  const spilloverScale =
    1 +
    (params.economicDependency / 100) * 0.4 +
    (params.modelConfidence / 100) * 0.15 +
    (params.falsePositiveRisk / 100) * 0.2 +
    (params.attributionUncertainty / 100) * 0.15 -
    (params.humanOversight / 100) * 0.15;

  const totalSpillover = baseSpillover * spilloverScale;
  const spilloverEnergy = totalSpillover * (0.35 + (params.economicDependency / 100) * 0.15);
  const spilloverTrade = totalSpillover * (0.3 + (params.falsePositiveRisk / 100) * 0.1);
  const spilloverStability = totalSpillover * (0.25 + (params.attributionUncertainty / 100) * 0.1);

  return { totalSpillover, spilloverEnergy, spilloverTrade, spilloverStability };
}

export function buildExplanation(
  baselineScore: number,
  aiScore: number,
  params: ScenarioParams,
): string {
  const delta = aiScore - baselineScore;
  const reasons: string[] = [];

  if (params.modelConfidence > 70) {
    reasons.push("high model confidence reduces hedging behavior");
  }
  if (params.falsePositiveRisk > 50) {
    reasons.push("elevated false-positive risk inflates perceived threat density");
  }
  if (params.humanOversight < 40) {
    reasons.push("weak human oversight lowers the barrier to autonomous action");
  }
  if (params.attributionUncertainty > 50) {
    reasons.push("attribution ambiguity prolongs deterrent ambiguity");
  }
  if (params.detectionSpeed > 60) {
    reasons.push("compressed detection windows truncate de-escalation intervals");
  }
  if (params.economicDependency > 60) {
    reasons.push("deep economic coupling amplifies secondary contagion");
  }
  if (reasons.length === 0) {
    reasons.push("current parameter mix produces a neutral risk delta relative to baseline");
  }

  const deltaLabel = delta > 0 ? `+${delta}` : `${delta}`;
  const verb = delta > 0 ? "exceeds" : delta < 0 ? "is below" : "matches";

  let expl = `The AI-assisted score of ${aiScore} ${verb} the baseline of ${baselineScore}`;
  if (delta !== 0) {
    expl += ` by ${deltaLabel} points`;
  }
  expl += `, primarily because ${reasons[0]}.`;

  if (reasons.length > 1) {
    expl += ` Secondary effects from ${reasons.slice(1).join(" and ")} further widen the escalation envelope.`;
  }

  return expl;
}

export function scoreScenario(
  incident: ScoreIncidentInput,
  params: ScenarioParams,
): ScenarioScoreResult {
  const baselineScore = incident.baselineRisk;
  const aiScore = computeAiScore(baselineScore, params);
  const delta = aiScore - baselineScore;
  const spillover = computeSpillover(incident.economicSpillover, params);

  const comparisonData = incident.vectors.map((v) => ({
    name: v.name,
    baseline: v.baseline,
    ai: v.ai,
  }));

  return {
    baselineScore,
    aiScore,
    delta,
    ...spillover,
    explanation: buildExplanation(baselineScore, aiScore, params),
    driverBreakdown: computeDriverBreakdown(params),
    comparisonData,
  };
}

export function getPresetById(id: string): ScenarioPreset | undefined {
  return SCENARIO_PRESETS.find((p) => p.id === id);
}
