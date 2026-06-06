import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  Cell,
} from "recharts";
import { AppShell } from "@/components/app-shell";
import { incidents, severityClass, domainClass } from "@/lib/mock-data";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, AlertTriangle, Activity, Zap, Globe, ArrowRightLeft, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/simulator")({
  head: () => ({
    meta: [
      { title: "Scenario Simulator · Escalation Risk Lab" },
      {
        name: "description",
        content:
          "Tune detection speed, model confidence, oversight, and coupling to compare Baseline vs AI-Assisted escalation risk and spillover.",
      },
    ],
  }),
  component: Simulator,
});

function ParameterSlider({
  label,
  value,
  onChange,
  hint,
  icon: Icon,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  hint: string;
  icon: React.ElementType;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Icon className="h-3.5 w-3.5 text-muted-foreground" />
        <label className="text-xs font-semibold uppercase tracking-wider text-card-foreground">
          {label}
        </label>
      </div>
      <div className="flex items-center gap-3">
        <Slider
          value={[value]}
          min={0}
          max={100}
          step={1}
          onValueChange={(v) => onChange(v[0])}
          className="flex-1"
        />
        <span className="w-10 text-right font-mono text-xs text-muted-foreground tabular-nums">
          {value}
        </span>
      </div>
      <p className="text-[11px] leading-relaxed text-muted-foreground">{hint}</p>
    </div>
  );
}

function ScoreCard({
  title,
  score,
  subtitle,
  variant,
}: {
  title: string;
  score: number;
  subtitle: string;
  variant: "baseline" | "ai" | "delta";
}) {
  const colorClass =
    variant === "baseline"
      ? "text-chart-1"
      : variant === "ai"
      ? "text-risk-high"
      : score > 0
      ? "text-risk-high"
      : "text-risk-low";

  const Icon = variant === "delta" ? (score > 0 ? TrendingUp : TrendingDown) : Activity;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
          <Icon className="h-3 w-3" />
          {title}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className={cn("font-mono text-3xl font-bold tracking-tight", colorClass)}>
          {score}
        </div>
        <div className="mt-1 text-xs text-muted-foreground">{subtitle}</div>
      </CardContent>
    </Card>
  );
}

function SpilloverCard({
  title,
  value,
  max,
  icon: Icon,
  label,
}: {
  title: string;
  value: number;
  max: number;
  icon: React.ElementType;
  label: string;
}) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-muted-foreground" />
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex items-baseline justify-between">
          <span className="font-mono text-xl font-bold text-card-foreground">{value.toFixed(1)}</span>
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</span>
        </div>
        <Progress value={pct} />
        <p className="text-[11px] text-muted-foreground">{pct}% of modeled maximum exposure</p>
      </CardContent>
    </Card>
  );
}

function Simulator() {
  const [incidentId, setIncidentId] = useState(incidents[0].id);
  const [detectionSpeed, setDetectionSpeed] = useState(55);
  const [modelConfidence, setModelConfidence] = useState(65);
  const [falsePositiveRisk, setFalsePositiveRisk] = useState(40);
  const [humanOversight, setHumanOversight] = useState(50);
  const [attributionUncertainty, setAttributionUncertainty] = useState(45);
  const [economicDependency, setEconomicDependency] = useState(60);

  const inc = incidents.find((i) => i.id === incidentId)!;

  const {
    baselineScore,
    aiScore,
    delta,
    spilloverEnergy,
    spilloverTrade,
    spilloverStability,
    explanation,
    driverBreakdown,
    comparisonData,
  } = useMemo(() => {
    const baseline = inc.baselineRisk;

    // Weights sum to roughly 1.0 so delta stays in credible range
    const wDetection = 0.12;
    const wConfidence = 0.18;
    const wFalsePos = 0.20;
    const wOversight = -0.22; // negative: stronger oversight reduces risk
    const wAttribution = 0.15;
    const wDependency = 0.15;

    const rawAi =
      baseline +
      detectionSpeed * wDetection +
      modelConfidence * wConfidence +
      falsePositiveRisk * wFalsePos +
      humanOversight * wOversight +
      attributionUncertainty * wAttribution +
      economicDependency * wDependency;

    const ai = Math.min(100, Math.max(baseline, Math.round(rawAi)));
    const d = ai - baseline;

    // Spillover: base from incident, scaled by dependency + other factors
    const baseSpillover = inc.economicSpillover;
    const spilloverScale =
      1 +
      (economicDependency / 100) * 0.4 +
      (modelConfidence / 100) * 0.15 +
      (falsePositiveRisk / 100) * 0.2 +
      (attributionUncertainty / 100) * 0.15 -
      (humanOversight / 100) * 0.15;

    const totalSpillover = baseSpillover * spilloverScale;
    // Split into three channels with some variance
    const spilloverEnergy = totalSpillover * (0.35 + (economicDependency / 100) * 0.15);
    const spilloverTrade = totalSpillover * (0.30 + (falsePositiveRisk / 100) * 0.1);
    const spilloverStability = totalSpillover * (0.25 + (attributionUncertainty / 100) * 0.1);

    // Driver breakdown for the chart
    const drivers = [
      { name: "Detection speed", contribution: Math.round(detectionSpeed * wDetection) },
      { name: "Model confidence", contribution: Math.round(modelConfidence * wConfidence) },
      { name: "False positive", contribution: Math.round(falsePositiveRisk * wFalsePos) },
      { name: "Attribution", contribution: Math.round(attributionUncertainty * wAttribution) },
      { name: "Econ. dependency", contribution: Math.round(economicDependency * wDependency) },
      { name: "Human oversight", contribution: Math.round(humanOversight * wOversight) },
    ];

    const comparison = [
      { name: "Decision speed", baseline: inc.vectors[0].baseline, ai: inc.vectors[0].ai },
      { name: "Misattribution", baseline: inc.vectors[1].baseline, ai: inc.vectors[1].ai },
      { name: "Escalation latency", baseline: inc.vectors[2].baseline, ai: inc.vectors[2].ai },
      { name: "Public signaling", baseline: inc.vectors[3].baseline, ai: inc.vectors[3].ai },
      { name: "Allied coupling", baseline: inc.vectors[4].baseline, ai: inc.vectors[4].ai },
    ];

    // Build a natural-language explanation
    const reasons: string[] = [];
    if (modelConfidence > 70) reasons.push("high model confidence reduces hedging behavior");
    if (falsePositiveRisk > 50) reasons.push("elevated false-positive risk inflates perceived threat density");
    if (humanOversight < 40) reasons.push("weak human oversight lowers the barrier to autonomous action");
    if (attributionUncertainty > 50) reasons.push("attribution ambiguity prolongs deterrent ambiguity");
    if (detectionSpeed > 60) reasons.push("compressed detection windows truncate de-escalation intervals");
    if (economicDependency > 60) reasons.push("deep economic coupling amplifies secondary contagion");
    if (reasons.length === 0) reasons.push("current parameter mix produces a neutral risk delta relative to baseline");

    const expl = `The AI-assisted score of ${ai} exceeds the baseline of ${baseline} by ${d > 0 ? "+" + d : d} points, primarily because ${reasons[0]}.${
      reasons.length > 1 ? ` Secondary effects from ${reasons.slice(1).join(" and ")} further widen the escalation envelope.` : ""
    }`;

    return {
      baselineScore: baseline,
      aiScore: ai,
      delta: d,
      spilloverEnergy,
      spilloverTrade,
      spilloverStability,
      explanation: expl,
      driverBreakdown: drivers,
      comparisonData: comparison,
    };
  }, [
    inc,
    detectionSpeed,
    modelConfidence,
    falsePositiveRisk,
    humanOversight,
    attributionUncertainty,
    economicDependency,
  ]);

  return (
    <AppShell
      title="Scenario Simulator"
      subtitle="Compare Baseline vs AI-Assisted escalation risk by tuning operational parameters. Adjust detection speed, model confidence, oversight, and systemic coupling to see how the escalation envelope shifts."
    >
      <div className="space-y-6">
        {/* Featured banner — primary feature */}
        <div className="relative overflow-hidden rounded-lg border border-border bg-card">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
          <div className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between md:p-6">
            <div className="flex items-start gap-4">
              <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-border bg-muted/50 text-foreground md:flex">
                <Activity className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                  <span className="inline-flex h-1 w-1 rounded-full bg-primary" />
                  Primary instrument · Escalation Risk Lab
                </div>
                <h2 className="mt-1.5 font-serif text-2xl leading-tight tracking-tight text-foreground md:text-[28px]">
                  Model the counterfactual envelope of AI-assisted decision loops.
                </h2>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-6 border-l-0 border-t border-border pt-4 md:border-l md:border-t-0 md:pl-6 md:pt-0">
              <div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Parameters</div>
                <div className="numeric mt-0.5 font-serif text-xl text-foreground">6</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Vectors</div>
                <div className="numeric mt-0.5 font-serif text-xl text-foreground">5</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Channels</div>
                <div className="numeric mt-0.5 font-serif text-xl text-foreground">3</div>
              </div>
            </div>
          </div>
        </div>

        {/* Incident selector */}
        <div className="rounded-lg border border-border bg-card p-4 md:p-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Anchor incident
              </div>
              <select
                value={incidentId}
                onChange={(e) => setIncidentId(e.target.value)}
                className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring md:w-96"
              >
                {incidents.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.id} — {i.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className={cn("rounded-md border px-2.5 py-1 text-[11px] font-medium", domainClass[inc.domain])}>
                {inc.domain}
              </span>
              <span className={cn("rounded-md border px-2.5 py-1 text-[11px] font-medium", severityClass[inc.severity])}>
                {inc.severity}
              </span>
              <span className="rounded-md border border-border bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                {inc.date}
              </span>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
          {/* Controls panel */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-semibold uppercase tracking-wider">Parameters</CardTitle>
                <CardDescription>
                  Adjust each slider to model how AI-enabled capabilities reshape the incident escalation envelope.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <ParameterSlider
                  label="Detection speed"
                  value={detectionSpeed}
                  onChange={setDetectionSpeed}
                  hint="How quickly AI systems flag anomalous events. Faster detection compresses decision windows."
                  icon={Zap}
                />
                <ParameterSlider
                  label="Model confidence"
                  value={modelConfidence}
                  onChange={setModelConfidence}
                  hint="Average confidence score of deployed models. Overconfidence can suppress hedging behavior."
                  icon={ShieldCheck}
                />
                <ParameterSlider
                  label="False positive risk"
                  value={falsePositiveRisk}
                  onChange={setFalsePositiveRisk}
                  hint="Probability that an alert is erroneous. Elevated rates inflate perceived threat density."
                  icon={AlertTriangle}
                />
                <ParameterSlider
                  label="Human oversight strength"
                  value={humanOversight}
                  onChange={setHumanOversight}
                  hint="Degree of meaningful human review before action. Strong oversight dampens autonomous escalation."
                  icon={Activity}
                />
                <ParameterSlider
                  label="Attribution uncertainty"
                  value={attributionUncertainty}
                  onChange={setAttributionUncertainty}
                  hint="Ambiguity around the actor responsible. Uncertainty weakens deterrence and invites probing."
                  icon={Globe}
                />
                <ParameterSlider
                  label="Economic dependency"
                  value={economicDependency}
                  onChange={setEconomicDependency}
                  hint="Cross-sector and cross-border economic coupling. Higher dependency amplifies spillover contagion."
                  icon={ArrowRightLeft}
                />
              </CardContent>
            </Card>
          </div>

          {/* Outputs panel */}
          <div className="space-y-6">
            {/* Score cards */}
            <div className="grid gap-4 sm:grid-cols-3">
              <ScoreCard
                title="Baseline escalation"
                score={baselineScore}
                subtitle="Human-only decision loop"
                variant="baseline"
              />
              <ScoreCard
                title="AI-assisted escalation"
                score={aiScore}
                subtitle="Modeled AI-enabled loop"
                variant="ai"
              />
              <ScoreCard
                title="Delta"
                score={delta}
                subtitle={`Risk shift: ${delta > 0 ? "+" + delta : delta} index points`}
                variant="delta"
              />
            </div>

            {/* Charts row */}
            <div className="grid gap-4 lg:grid-cols-2">
              {/* Radar comparison */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-semibold">Escalation vectors</CardTitle>
                  <CardDescription>Baseline vs AI-assisted risk across five core dimensions.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="70%" data={comparisonData}>
                        <PolarGrid stroke="var(--border)" />
                        <PolarAngleAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                        <Radar name="Baseline" dataKey="baseline" stroke="var(--chart-1)" fill="var(--chart-1)" fillOpacity={0.15} strokeWidth={2} />
                        <Radar name="AI-assisted" dataKey="ai" stroke="var(--chart-3)" fill="var(--chart-3)" fillOpacity={0.15} strokeWidth={2} />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                        <Tooltip
                          contentStyle={{
                            background: "var(--popover)",
                            border: "1px solid var(--border)",
                            borderRadius: 6,
                            fontSize: 12,
                          }}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Driver breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-semibold">Parameter impact</CardTitle>
                  <CardDescription>Net contribution of each parameter to the AI-assisted score.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={driverBreakdown} layout="vertical" margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                        <XAxis type="number" domain={[-25, 25]} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                        <YAxis dataKey="name" type="category" width={110} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                        <Tooltip
                          cursor={{ fill: "var(--muted)" }}
                          contentStyle={{
                            background: "var(--popover)",
                            border: "1px solid var(--border)",
                            borderRadius: 6,
                            fontSize: 12,
                          }}
                        />
                        <Bar dataKey="contribution" radius={[0, 4, 4, 0]}>
                          {driverBreakdown.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.contribution >= 0 ? "var(--chart-3)" : "var(--chart-2)"} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Spillover cards */}
            <div className="grid gap-4 sm:grid-cols-3">
              <SpilloverCard
                title="Energy markets"
                value={spilloverEnergy}
                max={60}
                icon={Zap}
                label="$B exposure"
              />
              <SpilloverCard
                title="Trade flows"
                value={spilloverTrade}
                max={60}
                icon={ArrowRightLeft}
                label="$B exposure"
              />
              <SpilloverCard
                title="Regional stability"
                value={spilloverStability}
                max={60}
                icon={Globe}
                label="$B exposure"
              />
            </div>

            {/* Explanation */}
            <Card className="border-l-4 border-l-primary">
              <CardContent className="py-5">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 rounded-full bg-primary/10 p-1.5">
                    <Activity className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-card-foreground">Why the score changed</div>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{explanation}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
