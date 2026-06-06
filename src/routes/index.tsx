import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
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
  Legend,
} from "recharts";
import { ArrowUpRight, TrendingUp, AlertTriangle, Activity, DollarSign } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import {
  incidents,
  overviewMetrics,
  trendSeries,
  domainBreakdown,
  severityClass,
  domainClass,
} from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Overview · Escalation Risk Lab" },
      {
        name: "description",
        content:
          "Compare baseline and AI-assisted escalation risk across geopolitical, cyber, and energy incidents.",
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
              delta.positive
                ? "bg-risk-high/10 text-risk-high"
                : "bg-risk-low/10 text-risk-low",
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
  const delta = overviewMetrics.avgAi - overviewMetrics.avgBaseline;
  return (
    <AppShell
      title="Overview"
      subtitle="A high-level read on how AI-enabled systems are shifting escalation risk and economic spillovers across the monitored incident corpus."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Monitored incidents"
          value={String(overviewMetrics.totalIncidents)}
          hint="Across 3 domains · synthetic corpus"
          icon={Activity}
        />
        <StatCard
          label="Avg. baseline risk"
          value={`${overviewMetrics.avgBaseline}`}
          hint="Index 0–100, human-only decision loop"
          icon={TrendingUp}
        />
        <StatCard
          label="Avg. AI-assisted risk"
          value={`${overviewMetrics.avgAi}`}
          hint="With generative/automated advisors"
          icon={AlertTriangle}
          delta={{ value: `+${delta}`, positive: true }}
        />
        <StatCard
          label="Modeled spillover"
          value={`$${overviewMetrics.totalSpillover.toFixed(1)}B`}
          hint="Cumulative economic impact"
          icon={DollarSign}
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="rounded-lg border border-border bg-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold tracking-tight text-card-foreground">
                Escalation risk trajectory
              </div>
              <div className="text-xs text-muted-foreground">
                Rolling 12-month index · baseline vs. AI-assisted
              </div>
            </div>
            <div className="hidden gap-3 text-xs text-muted-foreground sm:flex">
              <Legend payload={[]} />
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
                <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="baseline" stroke="var(--chart-1)" strokeWidth={2} fill="url(#g1)" />
                <Area type="monotone" dataKey="ai" stroke="var(--chart-4)" strokeWidth={2} fill="url(#g2)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-5">
          <div className="text-sm font-semibold tracking-tight text-card-foreground">
            Domain breakdown
          </div>
          <div className="text-xs text-muted-foreground">Avg. risk index by domain</div>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={domainBreakdown} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="domain" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)" }} />
                <Bar dataKey="baseline" fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="ai" fill="var(--chart-4)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-lg border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <div className="text-sm font-semibold tracking-tight text-card-foreground">
              Recent incidents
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
                  <tr key={i.id} className="border-b border-border/60 last:border-0 hover:bg-muted/40">
                    <td className="px-5 py-3">
                      <div className="font-medium text-card-foreground">{i.name}</div>
                      <div className="font-mono text-[11px] text-muted-foreground">
                        {i.id} · {i.region}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className={cn("rounded-md border px-2 py-0.5 text-[11px] font-medium", domainClass[i.domain])}>
                        {i.domain}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={cn("rounded-md border px-2 py-0.5 text-[11px] font-medium", severityClass[i.severity])}>
                        {i.severity}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-card-foreground">{i.baselineRisk}</td>
                    <td className="px-5 py-3 text-right font-mono text-card-foreground">{i.aiAssistedRisk}</td>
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
