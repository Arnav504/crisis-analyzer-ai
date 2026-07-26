import type { Domain, Incident } from "@/lib/mock-data";

/** Controls which incident corpus the server loads. */
export type DataMode = "mock" | "replay";

export interface IncidentFeed {
  mode: DataMode;
  /** Human-readable source for UI badges */
  sourceLabel: string;
  /** Path used when mode=replay (for debugging / Trust page) */
  replayPath: string | null;
  incidents: Incident[];
  fetchedAt: string;
}

export const DATA_MODE_LABELS: Record<DataMode, string> = {
  mock: "synthetic feed",
  replay: "replay feed",
};

export function feedMonitorLabel(mode: DataMode): string {
  return `Live monitor · ${DATA_MODE_LABELS[mode]}`;
}

export function computeOverviewMetrics(incidents: Incident[]) {
  const n = incidents.length || 1;
  return {
    totalIncidents: incidents.length,
    avgBaseline: Math.round(incidents.reduce((s, i) => s + i.baselineRisk, 0) / n),
    avgAi: Math.round(incidents.reduce((s, i) => s + i.aiAssistedRisk, 0) / n),
    totalSpillover: incidents.reduce((s, i) => s + i.economicSpillover, 0),
  };
}

export function computeHighRiskCount(incidents: Incident[]) {
  return incidents.filter((i) => i.severity === "High" || i.severity === "Critical").length;
}

export function computeAvgEscalationScore(incidents: Incident[]) {
  if (incidents.length === 0) return 0;
  return (
    Math.round(
      (incidents.reduce((s, i) => s + (i.aiAssistedRisk - i.baselineRisk), 0) / incidents.length) *
        10,
    ) / 10
  );
}

export function computeAvgSpilloverScore(incidents: Incident[]) {
  if (incidents.length === 0) return 0;
  return (
    Math.round((incidents.reduce((s, i) => s + i.economicSpillover, 0) / incidents.length) * 10) /
    10
  );
}

export function computeDomainBreakdown(incidents: Incident[]) {
  return (["Geopolitical", "Cyber", "Energy"] as Domain[]).map((d) => {
    const subset = incidents.filter((i) => i.domain === d);
    const n = subset.length || 1;
    return {
      domain: d,
      count: subset.length,
      baseline: Math.round(subset.reduce((s, i) => s + i.baselineRisk, 0) / n),
      ai: Math.round(subset.reduce((s, i) => s + i.aiAssistedRisk, 0) / n),
      spillover: subset.reduce((s, i) => s + i.economicSpillover, 0),
    };
  });
}

export function computeTopEscalationDrivers(incidents: Incident[]) {
  if (incidents.length === 0 || !incidents[0]?.vectors?.length) return [];
  const names = incidents[0].vectors.map((v) => v.name);
  const aggregates = names.map((name) => {
    const baseline =
      incidents.reduce((s, i) => s + (i.vectors.find((v) => v.name === name)?.baseline ?? 0), 0) /
      incidents.length;
    const ai =
      incidents.reduce((s, i) => s + (i.vectors.find((v) => v.name === name)?.ai ?? 0), 0) /
      incidents.length;
    return {
      name,
      baseline: Math.round(baseline),
      ai: Math.round(ai),
      delta: Math.round(ai - baseline),
    };
  });
  return aggregates.sort((a, b) => b.delta - a.delta);
}

export function computeSectorBreakdown(incidents: Incident[]) {
  const bySector = new Map<string, Incident[]>();
  for (const i of incidents) {
    const list = bySector.get(i.sector) ?? [];
    list.push(i);
    bySector.set(i.sector, list);
  }
  return Array.from(bySector.entries())
    .map(([sector, subset]) => {
      const n = subset.length || 1;
      return {
        sector,
        baseline: Math.round(subset.reduce((s, i) => s + i.baselineRisk, 0) / n),
        ai: Math.round(subset.reduce((s, i) => s + i.aiAssistedRisk, 0) / n),
        spillover: subset.reduce((s, i) => s + i.economicSpillover, 0),
        incidents: subset.length,
      };
    })
    .sort((a, b) => b.spillover - a.spillover);
}
