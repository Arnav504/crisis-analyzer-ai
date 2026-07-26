import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";
import {
  ArrowUpRight,
  TrendingUp,
  AlertTriangle,
  Activity,
  DollarSign,
  Zap,
  BarChart3,
  Target,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { getIncidentsFeed } from "@/lib/api/incidents.functions";
import {
  computeAvgEscalationScore,
  computeAvgSpilloverScore,
  computeDomainBreakdown,
  computeHighRiskCount,
  computeOverviewMetrics,
  computeSectorBreakdown,
  computeTopEscalationDrivers,
} from "@/lib/incident-feed";
import { trendSeries, severityClass, domainClass } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  loader: () => getIncidentsFeed(),
  head: () => ({
    meta: [
      { title: "Overview · Escalation Risk Lab" },
      {
        name: "description",
        content:
          "Executive dashboard comparing baseline and AI-assisted escalation risk across geopolitical, cyber, and energy incidents.",
      },
      { property: "og:title", content: "Overview · Escalation Risk Lab" },
      {
        property: "og:description",
        content:
          "A think-tank workspace for analysts to study how AI-enabled systems shift escalation risk and economic spillovers.",
      },
    ],
  }),
  component: Overview,
});

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  delta,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  delta?: { value: string; positive?: boolean };
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <div className="flex items-start justify-between">
        <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
          {label}
        </div>
        <div className="rounded-md bg-muted p-1.5 text-muted-foreground">
          <Icon className="h-3.5 w-3.5" />
        </div>
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <div className="text-2xl font-semibold tracking-tight text-card-foreground">{value}</div>
        {delta && (
          <span
            className={cn(
              "rounded px-1.5 py-0.5 text-[11px] font-medium",
              delta.positive ? "bg-risk-high/10 text-risk-high" : "bg-risk-low/10 text-risk-low",
            )}
          >
            {delta.value}
          </span>
        )}
      </div>
      {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}

function ChartTooltip(props: any) {
  const { active, payload, label } = props;
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-border bg-popover px-3 py-2 text-xs shadow-md">
      <div className="mb-1 font-medium text-popover-foreground">{label}</div>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex items-center gap-2 text-muted-foreground">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
          <span className="capitalize">{p.dataKey}</span>
          <span className="ml-auto font-mono text-popover-foreground">{p.value}</span>
        </div>
      ))}
    </div>
  );
}

function Overview() {
  const feed = Route.useLoaderData();
  const { incidents, mode, sourceLabel } = feed;
  const overviewMetrics = computeOverviewMetrics(incidents);
  const highRiskCount = computeHighRiskCount(incidents);
  const avgEscalationScore = computeAvgEscalationScore(incidents);
  const avgSpilloverScore = computeAvgSpilloverScore(incidents);
  const domainBreakdown = computeDomainBreakdown(incidents);
  const sectorBreakdown = computeSectorBreakdown(incidents);
  const topEscalationDrivers = computeTopEscalationDrivers(incidents);
  const corpusHint = mode === "replay" ? "replay dump" : "synthetic corpus";

  return (
    <AppShell
      title="Executive Dashboard"
      subtitle="Real-time intelligence on how AI-enabled systems are reshaping escalation risk and economic spillover trajectories across the monitored incident corpus."
      dataMode={mode}
      sourceLabel={sourceLabel}
    >
      {/* Executive Summary */}
      <div className="rounded-lg border border-border bg-card p-5 md:p-6">
        <div className="text-sm font-semibold tracking-tight text-card-foreground">
          Executive Summary
        </div>
        <p className="mt-2 max-w-4xl text-sm leading-relaxed text-muted-foreground">
          AI-enabled decision support is compressing response timelines across the monitored
          incident corpus. Average escalation scores have risen{" "}
          <strong className="text-risk-high">+{avgEscalationScore} points</strong> when generative
          advisors are present, with the most pronounced shifts in decision-speed and misattribution
          vectors. Energy and finance sectors show the largest absolute spillover exposure. Of the{" "}
          {overviewMetrics.totalIncidents} {corpusHint} incidents under review,{" "}
          <strong>{highRiskCount}</strong> are classified high-risk or critical under AI-assisted
          conditions—compared with fewer under baseline human-only protocols.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Incidents"
          value={String(overviewMetrics.totalIncidents)}
          hint={`Monitored across 3 domains · ${corpusHint}`}
          icon={Activity}
        />
        <StatCard
          label="High-Risk Incidents"
          value={String(highRiskCount)}
          hint={`${
            overviewMetrics.totalIncidents
              ? Math.round((highRiskCount / overviewMetrics.totalIncidents) * 100)
              : 0
          }% of corpus classified High or Critical`}
          icon={AlertTriangle}
          delta={{ value: "AI-assisted", positive: true }}
        />
        <StatCard
          label="Avg. Escalation Score"
          value={`+${avgEscalationScore}`}
          hint="Mean AI-assisted delta over baseline (0–100 index)"
          icon={Zap}
          delta={{ value: "Widening", positive: true }}
        />
        <StatCard
          label="Avg. Spillover Score"
          value={`$${avgSpilloverScore}B`}
          hint="Mean modeled economic impact per incident"
          icon={DollarSign}
          delta={{ value: "Modeled", positive: true }}
        />
      </div>

      {/* Charts Row */}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {/* Risk Trajectory */}
        <div className="rounded-lg border border-border bg-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold tracking-tight text-card-foreground">
                Escalation Risk Trajectory
              </div>
              <div className="text-xs text-muted-foreground">
                Rolling 12-month index · baseline vs. AI-assisted
              </div>
            </div>
            <div className="hidden gap-3 text-xs text-muted-foreground sm:flex">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-chart-1" /> Baseline
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-chart-4" /> AI-assisted
              </span>
            </div>
          </div>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendSeries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-4)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--chart-4)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="month"
                  stroke="var(--muted-foreground)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="var(--muted-foreground)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<ChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="baseline"
                  stroke="var(--chart-1)"
                  strokeWidth={2}
                  fill="url(#g1)"
                />
                <Area
                  type="monotone"
                  dataKey="ai"
                  stroke="var(--chart-4)"
                  strokeWidth={2}
                  fill="url(#g2)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sector Breakdown */}
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="text-sm font-semibold tracking-tight text-card-foreground">
            Sector Risk Comparison
          </div>
          <div className="text-xs text-muted-foreground">Baseline vs. AI-assisted by sector</div>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={sectorBreakdown}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="sector"
                  stroke="var(--muted-foreground)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="var(--muted-foreground)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)" }} />
                <Bar dataKey="baseline" fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="ai" fill="var(--chart-4)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row: Top Drivers + Domain Breakdown */}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {/* Top Escalation Drivers */}
        <div className="rounded-lg border border-border bg-card p-5 lg:col-span-2">
          <div className="mb-4">
            <div className="text-sm font-semibold tracking-tight text-card-foreground">
              Top Escalation Drivers
            </div>
            <div className="text-xs text-muted-foreground">
              Vector score deltas (AI-assisted minus baseline) averaged across all incidents
            </div>
          </div>
          <div className="space-y-4">
            {topEscalationDrivers.map((driver, idx) => {
              const maxDelta = topEscalationDrivers[0].delta;
              const pct = (driver.delta / maxDelta) * 100;
              return (
                <div key={driver.name} className="flex items-center gap-4">
                  <div className="w-8 text-right text-xs font-medium text-muted-foreground">
                    {idx + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-card-foreground">
                        {driver.name}
                      </span>
                      <span className="text-xs font-mono text-risk-high">+{driver.delta}</span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-risk-high transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
                      <span>Baseline {driver.baseline}</span>
                      <span>AI-assisted {driver.ai}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Domain Summary */}
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="text-sm font-semibold tracking-tight text-card-foreground">
            Domain Exposure
          </div>
          <div className="text-xs text-muted-foreground">Aggregate spillover by domain</div>
          <div className="mt-4 space-y-3">
            {domainBreakdown.map((d) => (
              <div
                key={d.domain}
                className="flex items-center justify-between rounded-md border border-border/60 bg-muted/30 px-3 py-2.5"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "inline-block h-2 w-2 rounded-full",
                      d.domain === "Geopolitical"
                        ? "bg-chart-1"
                        : d.domain === "Cyber"
                          ? "bg-chart-2"
                          : "bg-chart-3",
                    )}
                  />
                  <span className="text-sm font-medium text-card-foreground">{d.domain}</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold text-card-foreground">
                    ${d.spillover.toFixed(1)}B
                  </div>
                  <div className="text-[11px] text-muted-foreground">{d.count} incidents</div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 border-t border-border pt-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Total Modeled Impact</span>
              <span className="font-semibold text-card-foreground">
                ${overviewMetrics.totalSpillover.toFixed(1)}B
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Incidents */}
      <div className="mt-6 rounded-lg border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <div className="text-sm font-semibold tracking-tight text-card-foreground">
              Recent Incidents
            </div>
            <div className="text-xs text-muted-foreground">
              Sorted by recorded date · open the explorer to filter and dive deeper
            </div>
          </div>
          <Link
            to="/incidents"
            className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
          >
            Open explorer <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                <th className="px-5 py-3 font-medium">Incident</th>
                <th className="px-5 py-3 font-medium">Domain</th>
                <th className="px-5 py-3 font-medium">Severity</th>
                <th className="px-5 py-3 font-medium text-right">Baseline</th>
                <th className="px-5 py-3 font-medium text-right">AI-assisted</th>
                <th className="px-5 py-3 font-medium text-right">Δ</th>
                <th className="px-5 py-3 font-medium text-right">Spillover</th>
              </tr>
            </thead>
            <tbody>
              {incidents.slice(0, 6).map((i) => {
                const d = i.aiAssistedRisk - i.baselineRisk;
                return (
                  <tr
                    key={i.id}
                    className="border-b border-border/60 last:border-0 hover:bg-muted/40"
                  >
                    <td className="px-5 py-3">
                      <div className="font-medium text-card-foreground">{i.name}</div>
                      <div className="font-mono text-[11px] text-muted-foreground">
                        {i.id} · {i.region}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={cn(
                          "rounded-md border px-2 py-0.5 text-[11px] font-medium",
                          domainClass[i.domain],
                        )}
                      >
                        {i.domain}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={cn(
                          "rounded-md border px-2 py-0.5 text-[11px] font-medium",
                          severityClass[i.severity],
                        )}
                      >
                        {i.severity}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-card-foreground">
                      {i.baselineRisk}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-card-foreground">
                      {i.aiAssistedRisk}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-risk-high">+{d}</td>
                    <td className="px-5 py-3 text-right font-mono text-card-foreground">
                      ${i.economicSpillover.toFixed(1)}B
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
