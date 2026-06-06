import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { AppShell } from "@/components/app-shell";
import { incidents, severityClass, domainClass } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/simulator")({
  head: () => ({
    meta: [
      { title: "Scenario Simulator · Escalation Risk Lab" },
      {
        name: "description",
        content:
          "Tune AI autonomy, decision-window compression, and market coupling to model escalation outcomes for any monitored incident.",
      },
    ],
  }),
  component: Simulator,
});

function Slider({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  hint: string;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label className="text-xs font-medium text-card-foreground">{label}</label>
        <span className="font-mono text-xs text-muted-foreground">{value}%</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full accent-primary"
      />
      <div className="mt-1 text-[11px] text-muted-foreground">{hint}</div>
    </div>
  );
}

function Simulator() {
  const [incidentId, setIncidentId] = useState(incidents[0].id);
  const [autonomy, setAutonomy] = useState(60);
  const [compression, setCompression] = useState(55);
  const [coupling, setCoupling] = useState(45);
  const [disinfo, setDisinfo] = useState(40);

  const inc = incidents.find((i) => i.id === incidentId)!;

  const { projected, projectedRisk, projectedSpillover } = useMemo(() => {
    const multiplier =
      1 +
      (autonomy / 100) * 0.35 +
      (compression / 100) * 0.25 +
      (coupling / 100) * 0.2 +
      (disinfo / 100) * 0.15;
    const series = inc.timeline.map((p) => ({
      day: p.day,
      baseline: p.baseline,
      ai: p.ai,
      projected: Math.min(100, Math.round(p.baseline * multiplier)),
    }));
    const peak = Math.max(...series.map((s) => s.projected));
    const spillover = +(inc.economicSpillover * multiplier).toFixed(1);
    return { projected: series, projectedRisk: peak, projectedSpillover: spillover };
  }, [inc, autonomy, compression, coupling, disinfo]);

  return (
    <AppShell
      title="Scenario Simulator"
      subtitle="Adjust capability and coupling parameters to model how AI-enabled systems reshape the escalation envelope of a chosen incident."
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-card p-5">
            <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Anchor incident
            </div>
            <select
              value={incidentId}
              onChange={(e) => setIncidentId(e.target.value)}
              className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
            >
              {incidents.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.id} — {i.name}
                </option>
              ))}
            </select>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <span className={cn("rounded-md border px-2 py-0.5 text-[11px] font-medium", domainClass[inc.domain])}>
                {inc.domain}
              </span>
              <span className={cn("rounded-md border px-2 py-0.5 text-[11px] font-medium", severityClass[inc.severity])}>
                {inc.severity}
              </span>
            </div>
          </div>

          <div className="space-y-5 rounded-lg border border-border bg-card p-5">
            <Slider label="AI autonomy" value={autonomy} onChange={setAutonomy} hint="Share of decisions delegated to automated advisors." />
            <Slider label="Decision-window compression" value={compression} onChange={setCompression} hint="How much faster than human OODA the loop runs." />
            <Slider label="Market / allied coupling" value={coupling} onChange={setCoupling} hint="Degree of cross-domain interdependence." />
            <Slider label="Disinformation pressure" value={disinfo} onChange={setDisinfo} hint="Generative narrative volume in the information environment." />
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-border bg-card p-5">
              <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">Baseline peak</div>
              <div className="mt-2 font-mono text-2xl font-semibold text-card-foreground">{Math.max(...inc.timeline.map((t) => t.baseline))}</div>
              <div className="text-xs text-muted-foreground">Human-only loop</div>
            </div>
            <div className="rounded-lg border border-border bg-card p-5">
              <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">Recorded AI peak</div>
              <div className="mt-2 font-mono text-2xl font-semibold text-card-foreground">{Math.max(...inc.timeline.map((t) => t.ai))}</div>
              <div className="text-xs text-muted-foreground">Observed AI-assisted</div>
            </div>
            <div className="rounded-lg border border-border bg-card p-5">
              <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">Projected peak</div>
              <div className="mt-2 font-mono text-2xl font-semibold text-risk-high">{projectedRisk}</div>
              <div className="text-xs text-muted-foreground">Spillover ≈ ${projectedSpillover}B</div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold tracking-tight text-card-foreground">Trajectory comparison</div>
                <div className="text-xs text-muted-foreground">Baseline, recorded AI-assisted, and your projected scenario</div>
              </div>
              <div className="hidden gap-3 text-xs text-muted-foreground sm:flex">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-chart-1" /> Baseline</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-chart-4" /> AI recorded</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-chart-3" /> Projected</span>
              </div>
            </div>
            <div className="mt-4 h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={projected} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} domain={[0, 100]} />
                  <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 6, fontSize: 12 }} />
                  <Line type="monotone" dataKey="baseline" stroke="var(--chart-1)" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="ai" stroke="var(--chart-4)" strokeWidth={2} dot={false} strokeDasharray="4 4" />
                  <Line type="monotone" dataKey="projected" stroke="var(--chart-3)" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-5 text-sm leading-relaxed text-muted-foreground">
            <span className="font-medium text-card-foreground">Interpretation. </span>
            With autonomy at {autonomy}% and compression at {compression}%, the projected escalation envelope for{" "}
            <span className="font-medium text-card-foreground">{inc.name}</span> reaches an index of{" "}
            <span className="font-mono text-card-foreground">{projectedRisk}</span> and modeled spillovers of{" "}
            <span className="font-mono text-card-foreground">${projectedSpillover}B</span>. Use these as relative comparisons, not point forecasts.
          </div>
        </div>
      </div>
    </AppShell>
  );
}