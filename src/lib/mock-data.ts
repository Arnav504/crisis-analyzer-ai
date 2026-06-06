export type Domain = "Geopolitical" | "Cyber" | "Energy";
export type Severity = "Low" | "Medium" | "High" | "Critical";
export type Relevance = "Low" | "Medium" | "High";

export interface Incident {
  id: string;
  name: string;
  domain: Domain;
  region: string;
  country: string;
  sector: string;
  date: string;
  baselineRisk: number; // 0-100
  aiAssistedRisk: number; // 0-100
  economicSpillover: number; // USD billions
  confidence: number; // 0-1
  severity: Severity;
  aiRelevance: Relevance;
  cyberRelevance: Relevance;
  summary: string;
  actors: string[];
  keyRiskFactors: string[];
  timeline: { day: number; baseline: number; ai: number }[];
  vectors: { name: string; baseline: number; ai: number }[];
}

const mkTimeline = (b0: number, a0: number, peakDay = 7, len = 14) =>
  Array.from({ length: len }, (_, i) => {
    const t = i / (len - 1);
    const peak = peakDay / (len - 1);
    const curve = Math.max(0, 1 - Math.abs(t - peak) * 2);
    return {
      day: i,
      baseline: Math.round(b0 + (100 - b0) * curve * 0.35 + (Math.sin(i) * 2)),
      ai: Math.round(a0 + (100 - a0) * curve * 0.55 + (Math.cos(i) * 2)),
    };
  });

export const incidents: Incident[] = [
  {
    id: "INC-2031",
    name: "Black Sea Maritime Standoff",
    domain: "Geopolitical",
    region: "Eastern Europe",
    country: "Ukraine / Russia",
    sector: "Shipping",
    date: "2025-11-04",
    baselineRisk: 48,
    aiAssistedRisk: 71,
    economicSpillover: 14.2,
    confidence: 0.82,
    severity: "High",
    aiRelevance: "High",
    cyberRelevance: "Medium",
    summary:
      "Contested freedom-of-navigation incident with automated targeting recommendations injecting compressed decision windows.",
    actors: ["NATO", "RU Black Sea Fleet", "Commercial shipping"],
    keyRiskFactors: [
      "Compressed C2 decision windows",
      "Autonomous targeting recommendations",
      "Grain corridor insurance shock",
    ],
    timeline: mkTimeline(48, 71, 6),
    vectors: [
      { name: "Decision speed", baseline: 40, ai: 82 },
      { name: "Misattribution", baseline: 30, ai: 64 },
      { name: "Escalation latency", baseline: 55, ai: 78 },
      { name: "Public signaling", baseline: 35, ai: 58 },
      { name: "Allied coupling", baseline: 50, ai: 70 },
    ],
  },
  {
    id: "INC-2118",
    name: "Transatlantic Cable Sabotage",
    domain: "Cyber",
    region: "North Atlantic",
    country: "Ireland / UK",
    sector: "Telecom",
    date: "2026-01-22",
    baselineRisk: 36,
    aiAssistedRisk: 62,
    economicSpillover: 22.8,
    confidence: 0.74,
    severity: "High",
    aiRelevance: "High",
    cyberRelevance: "High",
    summary:
      "Coordinated subsea fiber severance compounded by AI-generated disinformation framing the event as state-sponsored.",
    actors: ["Unknown APT", "Telecom consortium", "Insurance markets"],
    keyRiskFactors: [
      "AI-generated attribution narratives",
      "Cross-border bandwidth rerouting cost",
      "Insurance & re-insurance contagion",
    ],
    timeline: mkTimeline(36, 62, 8),
    vectors: [
      { name: "Decision speed", baseline: 45, ai: 70 },
      { name: "Misattribution", baseline: 55, ai: 88 },
      { name: "Escalation latency", baseline: 40, ai: 65 },
      { name: "Public signaling", baseline: 50, ai: 80 },
      { name: "Allied coupling", baseline: 35, ai: 55 },
    ],
  },
  {
    id: "INC-1987",
    name: "Gulf LNG Terminal Disruption",
    domain: "Energy",
    region: "Persian Gulf",
    country: "Qatar",
    sector: "Energy",
    date: "2025-09-14",
    baselineRisk: 52,
    aiAssistedRisk: 79,
    economicSpillover: 41.5,
    confidence: 0.88,
    severity: "Critical",
    aiRelevance: "Medium",
    cyberRelevance: "Low",
    summary:
      "Drone strike on liquefaction trains; algorithmic trading amplified spot-price shock across European futures within minutes.",
    actors: ["Non-state actor", "Energy majors", "Commodity markets"],
    keyRiskFactors: [
      "Algorithmic trading amplification",
      "European TTF futures shock",
      "Strait of Hormuz risk premium",
    ],
    timeline: mkTimeline(52, 79, 5),
    vectors: [
      { name: "Decision speed", baseline: 60, ai: 92 },
      { name: "Misattribution", baseline: 40, ai: 60 },
      { name: "Escalation latency", baseline: 55, ai: 80 },
      { name: "Public signaling", baseline: 45, ai: 72 },
      { name: "Allied coupling", baseline: 60, ai: 85 },
    ],
  },
  {
    id: "INC-2204",
    name: "Taiwan Strait Air Incident",
    domain: "Geopolitical",
    region: "East Asia",
    country: "Taiwan",
    sector: "Defense",
    date: "2026-03-09",
    baselineRisk: 58,
    aiAssistedRisk: 84,
    economicSpillover: 33.1,
    confidence: 0.79,
    severity: "Critical",
    aiRelevance: "High",
    cyberRelevance: "Medium",
    summary:
      "Near-miss between PLA and allied ISR platforms; co-pilot LLM advisories generated divergent escalation framings on both sides.",
    actors: ["PLA", "US INDOPACOM", "Regional allies"],
    keyRiskFactors: [
      "Divergent LLM advisory framings",
      "Compressed deconfliction window",
      "Semiconductor supply disruption",
    ],
    timeline: mkTimeline(58, 84, 7),
    vectors: [
      { name: "Decision speed", baseline: 50, ai: 90 },
      { name: "Misattribution", baseline: 35, ai: 70 },
      { name: "Escalation latency", baseline: 60, ai: 85 },
      { name: "Public signaling", baseline: 55, ai: 78 },
      { name: "Allied coupling", baseline: 65, ai: 88 },
    ],
  },
  {
    id: "INC-2056",
    name: "European Grid Ransomware Wave",
    domain: "Cyber",
    region: "Western Europe",
    country: "Germany / France / Italy",
    sector: "Energy",
    date: "2025-12-02",
    baselineRisk: 42,
    aiAssistedRisk: 68,
    economicSpillover: 18.4,
    confidence: 0.81,
    severity: "High",
    aiRelevance: "High",
    cyberRelevance: "High",
    summary:
      "Polymorphic ransomware tuned by generative agents hit three TSOs simultaneously, complicating attribution and response.",
    actors: ["Criminal syndicate", "TSO operators", "EU regulators"],
    keyRiskFactors: [
      "Generative malware polymorphism",
      "Simultaneous TSO impact",
      "Cross-border load balancing failure",
    ],
    timeline: mkTimeline(42, 68, 9),
    vectors: [
      { name: "Decision speed", baseline: 38, ai: 72 },
      { name: "Misattribution", baseline: 60, ai: 85 },
      { name: "Escalation latency", baseline: 45, ai: 68 },
      { name: "Public signaling", baseline: 40, ai: 65 },
      { name: "Allied coupling", baseline: 30, ai: 50 },
    ],
  },
  {
    id: "INC-1942",
    name: "Arctic Pipeline Pressure Anomaly",
    domain: "Energy",
    region: "Arctic",
    country: "Norway",
    sector: "Energy",
    date: "2025-08-19",
    baselineRisk: 28,
    aiAssistedRisk: 47,
    economicSpillover: 6.7,
    confidence: 0.68,
    severity: "Medium",
    aiRelevance: "Medium",
    cyberRelevance: "High",
    summary:
      "Sensor tampering produced false leak signatures; automated shutdown propagated through interconnected gas networks.",
    actors: ["Operator SCADA", "State regulator", "Adjacent grids"],
    keyRiskFactors: [
      "SCADA sensor spoofing",
      "Cascading automated shutdowns",
      "North Sea gas spot exposure",
    ],
    timeline: mkTimeline(28, 47, 6),
    vectors: [
      { name: "Decision speed", baseline: 30, ai: 55 },
      { name: "Misattribution", baseline: 45, ai: 60 },
      { name: "Escalation latency", baseline: 25, ai: 42 },
      { name: "Public signaling", baseline: 20, ai: 38 },
      { name: "Allied coupling", baseline: 25, ai: 40 },
    ],
  },
];

incidents.push(
  {
    id: "INC-2271",
    name: "Sanctions-Triggered Ruble Liquidity Squeeze",
    domain: "Geopolitical",
    region: "Eastern Europe",
    country: "Russia",
    sector: "Finance",
    date: "2026-02-11",
    baselineRisk: 44,
    aiAssistedRisk: 66,
    economicSpillover: 27.9,
    confidence: 0.77,
    severity: "High",
    aiRelevance: "Medium",
    cyberRelevance: "Low",
    summary:
      "Secondary sanctions on third-country banks triggered an algorithmic FX liquidity event; AI-driven hedging accelerated cross-asset contagion.",
    actors: ["OFAC", "CBR", "Tier-2 Asian banks", "FX market makers"],
    keyRiskFactors: [
      "Algorithmic FX deleveraging",
      "Secondary sanctions overreach",
      "EM credit spread widening",
    ],
    timeline: mkTimeline(44, 66, 7),
    vectors: [
      { name: "Decision speed", baseline: 50, ai: 78 },
      { name: "Misattribution", baseline: 30, ai: 48 },
      { name: "Escalation latency", baseline: 40, ai: 62 },
      { name: "Public signaling", baseline: 55, ai: 72 },
      { name: "Allied coupling", baseline: 45, ai: 65 },
    ],
  },
  {
    id: "INC-2308",
    name: "Red Sea Drone Swarm on Tanker Convoy",
    domain: "Geopolitical",
    region: "Middle East",
    country: "Yemen / Saudi Arabia",
    sector: "Shipping",
    date: "2026-04-02",
    baselineRisk: 55,
    aiAssistedRisk: 80,
    economicSpillover: 19.3,
    confidence: 0.85,
    severity: "Critical",
    aiRelevance: "High",
    cyberRelevance: "Medium",
    summary:
      "Coordinated UAV swarm guided by ML target-selection models struck a tanker convoy; reroute via Cape of Good Hope spiked freight rates 38%.",
    actors: ["Non-state militia", "Coalition naval forces", "Tanker operators"],
    keyRiskFactors: [
      "ML-guided swarm coordination",
      "Bab-el-Mandeb closure risk",
      "Container & tanker rate spike",
    ],
    timeline: mkTimeline(55, 80, 5),
    vectors: [
      { name: "Decision speed", baseline: 55, ai: 88 },
      { name: "Misattribution", baseline: 40, ai: 55 },
      { name: "Escalation latency", baseline: 50, ai: 75 },
      { name: "Public signaling", baseline: 60, ai: 82 },
      { name: "Allied coupling", baseline: 55, ai: 72 },
    ],
  },
  {
    id: "INC-2155",
    name: "Synthetic-Media Election Interference",
    domain: "Cyber",
    region: "Western Europe",
    country: "Germany",
    sector: "Government",
    date: "2026-02-25",
    baselineRisk: 30,
    aiAssistedRisk: 64,
    economicSpillover: 4.2,
    confidence: 0.71,
    severity: "High",
    aiRelevance: "High",
    cyberRelevance: "High",
    summary:
      "Generative audio/video impersonations of senior officials circulated 72 hours pre-vote, prompting emergency platform takedowns and equity volatility in DAX-listed defense names.",
    actors: ["Foreign IO actor", "Platform trust & safety", "Federal election office"],
    keyRiskFactors: [
      "Generative deepfake virality",
      "Platform takedown latency",
      "Equity volatility in defense names",
    ],
    timeline: mkTimeline(30, 64, 8),
    vectors: [
      { name: "Decision speed", baseline: 35, ai: 75 },
      { name: "Misattribution", baseline: 65, ai: 90 },
      { name: "Escalation latency", baseline: 30, ai: 55 },
      { name: "Public signaling", baseline: 50, ai: 82 },
      { name: "Allied coupling", baseline: 25, ai: 45 },
    ],
  },
  {
    id: "INC-2090",
    name: "Pacific Submarine Cable Tap",
    domain: "Cyber",
    region: "East Asia",
    country: "Japan / Philippines",
    sector: "Telecom",
    date: "2025-10-30",
    baselineRisk: 34,
    aiAssistedRisk: 58,
    economicSpillover: 11.8,
    confidence: 0.69,
    severity: "Medium",
    aiRelevance: "Low",
    cyberRelevance: "High",
    summary:
      "Suspected intelligence intercept on a trans-Pacific cable surfaced via routing anomalies; LLM-assisted forensics produced conflicting attribution reports.",
    actors: ["State intel service", "Hyperscaler clients", "Cable operator"],
    keyRiskFactors: [
      "BGP anomaly detection lag",
      "Hyperscaler customer exposure",
      "Conflicting forensic attributions",
    ],
    timeline: mkTimeline(34, 58, 9),
    vectors: [
      { name: "Decision speed", baseline: 30, ai: 55 },
      { name: "Misattribution", baseline: 60, ai: 80 },
      { name: "Escalation latency", baseline: 35, ai: 50 },
      { name: "Public signaling", baseline: 25, ai: 45 },
      { name: "Allied coupling", baseline: 40, ai: 58 },
    ],
  },
  {
    id: "INC-2342",
    name: "Sahel Coup Spillover & Uranium Squeeze",
    domain: "Geopolitical",
    region: "West Africa",
    country: "Niger",
    sector: "Energy",
    date: "2026-05-18",
    baselineRisk: 39,
    aiAssistedRisk: 60,
    economicSpillover: 9.4,
    confidence: 0.66,
    severity: "Medium",
    aiRelevance: "Low",
    cyberRelevance: "Low",
    summary:
      "Junta-imposed export halt on yellowcake tightened European utility fuel cycles; OSINT models projected 14-month inventory buffer.",
    actors: ["Military junta", "Orano", "EU utilities", "ECOWAS"],
    keyRiskFactors: [
      "Yellowcake export halt",
      "EU reactor refueling slippage",
      "Wagner / paramilitary involvement",
    ],
    timeline: mkTimeline(39, 60, 7),
    vectors: [
      { name: "Decision speed", baseline: 35, ai: 58 },
      { name: "Misattribution", baseline: 30, ai: 45 },
      { name: "Escalation latency", baseline: 45, ai: 65 },
      { name: "Public signaling", baseline: 40, ai: 60 },
      { name: "Allied coupling", baseline: 50, ai: 68 },
    ],
  },
  {
    id: "INC-2399",
    name: "Autonomous Air-Defense False Positive",
    domain: "Geopolitical",
    region: "Eastern Europe",
    country: "Poland",
    sector: "Defense",
    date: "2026-06-01",
    baselineRisk: 41,
    aiAssistedRisk: 73,
    economicSpillover: 7.6,
    confidence: 0.74,
    severity: "High",
    aiRelevance: "High",
    cyberRelevance: "Medium",
    summary:
      "ML-classifier in an integrated air-defense battery briefly tracked a civilian airliner as hostile; near-engagement triggered NATO Article 4 consultations.",
    actors: ["NATO IAMD", "Civil aviation authority", "Allied command"],
    keyRiskFactors: [
      "Classifier false-positive rate",
      "Human-on-the-loop reaction time",
      "Article 4 invocation threshold",
    ],
    timeline: mkTimeline(41, 73, 6),
    vectors: [
      { name: "Decision speed", baseline: 45, ai: 90 },
      { name: "Misattribution", baseline: 50, ai: 78 },
      { name: "Escalation latency", baseline: 40, ai: 70 },
      { name: "Public signaling", baseline: 35, ai: 60 },
      { name: "Allied coupling", baseline: 60, ai: 85 },
    ],
  },
);

export const severityClass: Record<Severity, string> = {
  Low: "bg-risk-low/15 text-risk-low border-risk-low/30",
  Medium: "bg-risk-medium/15 text-risk-medium border-risk-medium/30",
  High: "bg-risk-high/15 text-risk-high border-risk-high/30",
  Critical: "bg-risk-critical/15 text-risk-critical border-risk-critical/30",
};

export const domainClass: Record<Domain, string> = {
  Geopolitical: "bg-chart-1/10 text-chart-1 border-chart-1/30",
  Cyber: "bg-chart-2/10 text-chart-2 border-chart-2/30",
  Energy: "bg-chart-3/10 text-chart-3 border-chart-3/30",
};

export const overviewMetrics = {
  totalIncidents: incidents.length,
  avgBaseline: Math.round(incidents.reduce((s, i) => s + i.baselineRisk, 0) / incidents.length),
  avgAi: Math.round(incidents.reduce((s, i) => s + i.aiAssistedRisk, 0) / incidents.length),
  totalSpillover: incidents.reduce((s, i) => s + i.economicSpillover, 0),
};

export const trendSeries = Array.from({ length: 12 }, (_, i) => ({
  month: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][i],
  baseline: 30 + Math.round(Math.sin(i / 2) * 8 + i * 1.2),
  ai: 45 + Math.round(Math.cos(i / 2) * 10 + i * 2.1),
}));

export const domainBreakdown = (["Geopolitical", "Cyber", "Energy"] as Domain[]).map((d) => {
  const subset = incidents.filter((i) => i.domain === d);
  return {
    domain: d,
    count: subset.length,
    baseline: Math.round(subset.reduce((s, i) => s + i.baselineRisk, 0) / subset.length),
    ai: Math.round(subset.reduce((s, i) => s + i.aiAssistedRisk, 0) / subset.length),
    spillover: subset.reduce((s, i) => s + i.economicSpillover, 0),
  };
});

export const highRiskCount = incidents.filter(
  (i) => i.severity === "High" || i.severity === "Critical"
).length;

export const avgEscalationScore =
  Math.round(
    (incidents.reduce((s, i) => s + (i.aiAssistedRisk - i.baselineRisk), 0) /
      incidents.length) *
      10
  ) / 10;

export const avgSpilloverScore =
  Math.round(
    (incidents.reduce((s, i) => s + i.economicSpillover, 0) / incidents.length) *
      10
  ) / 10;

export const sectorBreakdown = [
  {
    sector: "Energy",
    baseline: 52,
    ai: 76,
    spillover: 48.2,
    incidents: 2,
  },
  {
    sector: "Shipping",
    baseline: 41,
    ai: 64,
    spillover: 19.5,
    incidents: 1,
  },
  {
    sector: "Telecom",
    baseline: 38,
    ai: 61,
    spillover: 24.6,
    incidents: 2,
  },
  {
    sector: "Finance",
    baseline: 45,
    ai: 70,
    spillover: 31.3,
    incidents: 1,
  },
];

export const topEscalationDrivers = (() => {
  const names = incidents[0].vectors.map((v) => v.name);
  const aggregates = names.map((name) => {
    const baseline =
      incidents.reduce((s, i) => s + i.vectors.find((v) => v.name === name)!.baseline, 0) /
      incidents.length;
    const ai =
      incidents.reduce((s, i) => s + i.vectors.find((v) => v.name === name)!.ai, 0) /
      incidents.length;
    return { name, baseline: Math.round(baseline), ai: Math.round(ai), delta: Math.round(ai - baseline) };
  });
  return aggregates.sort((a, b) => b.delta - a.delta);
})();

export const caseStudies = [
  {
    id: "CS-001",
    title: "When Co-Pilot LLMs Compressed Decision Windows",
    incidentId: "INC-2204",
    author: "Dr. M. Reyes",
    readMins: 9,
    excerpt:
      "How dual-use generative advisors shifted the OODA loop during a near-miss in the Taiwan Strait, reducing deliberation time by 38%.",
    tags: ["LLM advisors", "Decision speed", "Indo-Pacific"],
  },
  {
    id: "CS-002",
    title: "Algorithmic Trading and the LNG Shock",
    incidentId: "INC-1987",
    author: "S. Okafor",
    readMins: 12,
    excerpt:
      "Spot-price contagion from a single terminal strike propagated across three continents in under 4 minutes — a study in market coupling.",
    tags: ["Energy", "Markets", "Contagion"],
  },
  {
    id: "CS-003",
    title: "Synthetic Attribution: Cable Sabotage Case",
    incidentId: "INC-2118",
    author: "L. Bergström",
    readMins: 7,
    excerpt:
      "AI-generated forensic narratives produced conflicting attribution within 12 hours, complicating diplomatic response options.",
    tags: ["Cyber", "Attribution", "Disinformation"],
  },
];