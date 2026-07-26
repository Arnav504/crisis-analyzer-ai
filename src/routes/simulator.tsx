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
import { getIncidentsFeed } from "@/lib/api/incidents.functions";
import { severityClass, domainClass, type Incident } from "@/lib/mock-data";
import {
  DEFAULT_PARAMS,
  SCENARIO_PRESETS,
  scoreScenario,
  type ScenarioParams,
  type ScenarioPreset,
} from "@/lib/scoring";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Activity,
  Zap,
  Globe,
  ArrowRightLeft,
  ShieldCheck,
  FlaskConical,
} from "lucide-react";

export const Route = createFileRoute("/simulator")({
  loader: () => getIncidentsFeed(),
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
        <div className={cn("font-mono text-3xl font-bold tracking-tight", colorClass)}>{score}</div>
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
          <span className="font-mono text-xl font-bold text-card-foreground">
            {value.toFixed(1)}
          </span>
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
            {label}
          </span>
        </div>
        <Progress value={pct} />
        <p className="text-[11px] text-muted-foreground">{pct}% of modeled maximum exposure</p>
      </CardContent>
    </Card>
  );
}

function applyPreset(
  preset: ScenarioPreset,
  corpus: Incident[],
  setIncidentId: (id: string) => void,
  setParams: (params: ScenarioParams) => void,
  setActivePresetId: (id: string | null) => void,
) {
  if (preset.preferredIncidentId) {
    const exists = corpus.some((i) => i.id === preset.preferredIncidentId);
    if (exists) setIncidentId(preset.preferredIncidentId);
  }
  setParams(preset.params);
  setActivePresetId(preset.id);
}

function Simulator() {
  const { incidents, mode, sourceLabel } = Route.useLoaderData();
  const [incidentId, setIncidentId] = useState(incidents[0]?.id ?? "");
  const [params, setParams] = useState<ScenarioParams>(DEFAULT_PARAMS);
  const [activePresetId, setActivePresetId] = useState<string | null>("balanced");

  const {
    detectionSpeed,
    modelConfidence,
    falsePositiveRisk,
    humanOversight,
    attributionUncertainty,
    economicDependency,
  } = params;

  const updateParam = <K extends keyof ScenarioParams>(key: K, value: ScenarioParams[K]) => {
    setActivePresetId(null);
    setParams((prev) => ({ ...prev, [key]: value }));
  };

  const inc = incidents.find((i) => i.id === incidentId) ?? incidents[0];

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
  } = useMemo(
    () =>
      inc
        ? scoreScenario(inc, params)
        : {
            baselineScore: 0,
            aiScore: 0,
            delta: 0,
            spilloverEnergy: 0,
            spilloverTrade: 0,
            spilloverStability: 0,
            explanation: "No incidents loaded for the current DATA_MODE.",
            driverBreakdown: [],
            comparisonData: [],
          },
    [inc, params],
  );

  return (
    <AppShell
      title="Scenario Simulator"
      subtitle="Compare Baseline vs AI-Assisted escalation risk by tuning operational parameters. Adjust detection speed, model confidence, oversight, and systemic coupling to see how the escalation envelope shifts."
      dataMode={mode}
      sourceLabel={sourceLabel}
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
                <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  Parameters
                </div>
                <div className="numeric mt-0.5 font-serif text-xl text-foreground">6</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  Vectors
                </div>
                <div className="numeric mt-0.5 font-serif text-xl text-foreground">5</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  Channels
                </div>
                <div className="numeric mt-0.5 font-serif text-xl text-foreground">3</div>
              </div>
            </div>
          </div>
        </div>

        {/* Demo presets */}
        <div className="rounded-lg border border-border bg-card p-4 md:p-5">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-3.5 w-3.5 text-muted-foreground" />
            <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Demo presets
            </div>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            One-click scenarios for live demos. Selecting a preset loads parameters and a matching
            anchor incident when available.
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
            {SCENARIO_PRESETS.map((preset) => {
              const active = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    applyPreset(preset, incidents, setIncidentId, setParams, setActivePresetId)
                  }
                  className={cn(
                    "rounded-md border px-3 py-3 text-left transition-colors",
                    active
                      ? "border-primary/50 bg-primary/5"
                      : "border-border bg-muted/30 hover:bg-muted/60",
                  )}
                >
                  <div className="text-sm font-medium text-card-foreground">{preset.label}</div>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                    {preset.description}
                  </p>
                </button>
              );
            })}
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
                onChange={(e) => {
                  setActivePresetId(null);
                  setIncidentId(e.target.value);
                }}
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
              {inc && (
                <>
                  <span
                    className={cn(
                      "rounded-md border px-2.5 py-1 text-[11px] font-medium",
                      domainClass[inc.domain],
                    )}
                  >
                    {inc.domain}
                  </span>
                  <span
                    className={cn(
                      "rounded-md border px-2.5 py-1 text-[11px] font-medium",
                      severityClass[inc.severity],
                    )}
                  >
                    {inc.severity}
                  </span>
                  <span className="rounded-md border border-border bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                    {inc.date}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
          {/* Controls panel */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-semibold uppercase tracking-wider">
                  Parameters
                </CardTitle>
                <CardDescription>
                  Adjust each slider to model how AI-enabled capabilities reshape the incident
                  escalation envelope.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <ParameterSlider
                  label="Detection speed"
                  value={detectionSpeed}
                  onChange={(v) => updateParam("detectionSpeed", v)}
                  hint="How quickly AI systems flag anomalous events. Faster detection compresses decision windows."
                  icon={Zap}
                />
                <ParameterSlider
                  label="Model confidence"
                  value={modelConfidence}
                  onChange={(v) => updateParam("modelConfidence", v)}
                  hint="Average confidence score of deployed models. Overconfidence can suppress hedging behavior."
                  icon={ShieldCheck}
                />
                <ParameterSlider
                  label="False positive risk"
                  value={falsePositiveRisk}
                  onChange={(v) => updateParam("falsePositiveRisk", v)}
                  hint="Probability that an alert is erroneous. Elevated rates inflate perceived threat density."
                  icon={AlertTriangle}
                />
                <ParameterSlider
                  label="Human oversight strength"
                  value={humanOversight}
                  onChange={(v) => updateParam("humanOversight", v)}
                  hint="Degree of meaningful human review before action. Strong oversight dampens autonomous escalation."
                  icon={Activity}
                />
                <ParameterSlider
                  label="Attribution uncertainty"
                  value={attributionUncertainty}
                  onChange={(v) => updateParam("attributionUncertainty", v)}
                  hint="Ambiguity around the actor responsible. Uncertainty weakens deterrence and invites probing."
                  icon={Globe}
                />
                <ParameterSlider
                  label="Economic dependency"
                  value={economicDependency}
                  onChange={(v) => updateParam("economicDependency", v)}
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
                  <CardDescription>
                    Baseline vs AI-assisted risk across five core dimensions.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="70%" data={comparisonData}>
                        <PolarGrid stroke="var(--border)" />
                        <PolarAngleAxis
                          dataKey="name"
                          tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                        />
                        <PolarRadiusAxis
                          angle={30}
                          domain={[0, 100]}
                          tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                        />
                        <Radar
                          name="Baseline"
                          dataKey="baseline"
                          stroke="var(--chart-1)"
                          fill="var(--chart-1)"
                          fillOpacity={0.15}
                          strokeWidth={2}
                        />
                        <Radar
                          name="AI-assisted"
                          dataKey="ai"
                          stroke="var(--chart-3)"
                          fill="var(--chart-3)"
                          fillOpacity={0.15}
                          strokeWidth={2}
                        />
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
                  <CardDescription>
                    Net contribution of each parameter to the AI-assisted score.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={driverBreakdown}
                        layout="vertical"
                        margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="var(--border)"
                          horizontal={false}
                        />
                        <XAxis
                          type="number"
                          domain={[-25, 25]}
                          tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          dataKey="name"
                          type="category"
                          width={110}
                          tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                          axisLine={false}
                          tickLine={false}
                        />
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
                            <Cell
                              key={`cell-${index}`}
                              fill={entry.contribution >= 0 ? "var(--chart-3)" : "var(--chart-2)"}
                            />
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
                    <div className="text-sm font-semibold text-card-foreground">
                      Why the score changed
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {explanation}
                    </p>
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
