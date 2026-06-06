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
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
} from "recharts";
import { Search } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import {
  incidents,
  severityClass,
  domainClass,
  type Domain,
  type Incident,
} from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/incidents")({
  head: () => ({
    meta: [
      { title: "Incident Explorer · Escalation Risk Lab" },
      {
        name: "description",
        content:
          "Filter and compare baseline vs. AI-assisted escalation risk across geopolitical, cyber, and energy incidents.",
      },
    ],
  }),
  component: IncidentsPage,
});

const domains: ("All" | Domain)[] = ["All", "Geopolitical", "Cyber", "Energy"];

function IncidentsPage() {
  const [query, setQuery] = useState("");
  const [domain, setDomain] = useState<(typeof domains)[number]>("All");
  const [selectedId, setSelectedId] = useState<string>(incidents[0].id);

  const filtered = useMemo(
    () =>
      incidents.filter(
        (i) =>
          (domain === "All" || i.domain === domain) &&
          (query === "" ||
            i.name.toLowerCase().includes(query.toLowerCase()) ||
            i.region.toLowerCase().includes(query.toLowerCase()) ||
            i.id.toLowerCase().includes(query.toLowerCase())),
      ),
    [query, domain],
  );

  const selected: Incident =
    filtered.find((i) => i.id === selectedId) ?? filtered[0] ?? incidents[0];

  return (
    <AppShell
      title="Incident Explorer"
      subtitle="Browse the corpus, filter by domain, and inspect side-by-side trajectories for baseline and AI-assisted escalation pathways."
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        {/* List */}
        <div className="rounded-lg border border-border bg-card">
          <div className="space-y-3 border-b border-border p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, region or ID…"
                className="w-full rounded-md border border-border bg-background py-2 pl-9 pr-3 text-sm placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {domains.map((d) => (
                <button
                  key={d}
                  onClick={() => setDomain(d)}
                  className={cn(
                    "rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors",
                    domain === d
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:text-foreground",
                  )}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
          <ul className="max-h-[640px] divide-y divide-border overflow-auto">
            {filtered.map((i) => {
              const active = selected.id === i.id;
              const delta = i.aiAssistedRisk - i.baselineRisk;
              return (
                <li key={i.id}>
                  <button
                    onClick={() => setSelectedId(i.id)}
                    className={cn(
                      "w-full px-4 py-3 text-left transition-colors",
                      active ? "bg-muted/60" : "hover:bg-muted/40",
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-card-foreground">
                          {i.name}
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                          {i.id} · {i.region}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-sm text-card-foreground">{i.aiAssistedRisk}</div>
                        <div className="font-mono text-[11px] text-risk-high">+{delta}</div>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <span className={cn("rounded border px-1.5 py-0.5 text-[10px] font-medium", domainClass[i.domain])}>
                        {i.domain}
                      </span>
                      <span className={cn("rounded border px-1.5 py-0.5 text-[10px] font-medium", severityClass[i.severity])}>
                        {i.severity}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
            {filtered.length === 0 && (
              <li className="px-4 py-10 text-center text-sm text-muted-foreground">
                No incidents match the current filters.
              </li>
            )}
          </ul>
        </div>

        {/* Detail */}
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                  {selected.id} · {selected.date}
                </div>
                <h2 className="mt-1 text-lg font-semibold tracking-tight text-card-foreground">
                  {selected.name}
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  {selected.summary}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <span className={cn("rounded-md border px-2 py-1 text-[11px] font-medium", domainClass[selected.domain])}>
                  {selected.domain}
                </span>
                <span className={cn("rounded-md border px-2 py-1 text-[11px] font-medium", severityClass[selected.severity])}>
                  {selected.severity}
                </span>
              </div>
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { l: "Baseline risk", v: selected.baselineRisk, c: "text-card-foreground" },
                { l: "AI-assisted risk", v: selected.aiAssistedRisk, c: "text-risk-high" },
                { l: "Spillover", v: `$${selected.economicSpillover.toFixed(1)}B`, c: "text-card-foreground" },
                {
                  l: "Confidence",
                  v: `${Math.round(selected.confidence * 100)}%`,
                  c: "text-card-foreground",
                },
              ].map((s) => (
                <div key={s.l} className="rounded-md border border-border bg-background p-3">
                  <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                    {s.l}
                  </div>
                  <div className={cn("mt-1 font-mono text-lg font-semibold", s.c)}>{s.v}</div>
                </div>
              ))}
            </dl>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-lg border border-border bg-card p-5">
              <div className="text-sm font-semibold tracking-tight text-card-foreground">
                14-day risk trajectory
              </div>
              <div className="text-xs text-muted-foreground">
                Index 0–100 · simulated from incident T+0
              </div>
              <div className="mt-3 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={selected.timeline} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        background: "var(--popover)",
                        border: "1px solid var(--border)",
                        borderRadius: 6,
                        fontSize: 12,
                      }}
                    />
                    <Line type="monotone" dataKey="baseline" stroke="var(--chart-1)" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="ai" stroke="var(--chart-4)" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="rounded-lg border border-border bg-card p-5">
              <div className="text-sm font-semibold tracking-tight text-card-foreground">
                Escalation vectors
              </div>
              <div className="text-xs text-muted-foreground">
                Comparative profile across five drivers
              </div>
              <div className="mt-3 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={selected.vectors} outerRadius="75%">
                    <PolarGrid stroke="var(--border)" />
                    <PolarAngleAxis dataKey="name" tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} />
                    <Radar dataKey="baseline" stroke="var(--chart-1)" fill="var(--chart-1)" fillOpacity={0.25} />
                    <Radar dataKey="ai" stroke="var(--chart-4)" fill="var(--chart-4)" fillOpacity={0.25} />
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
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-5">
            <div className="text-sm font-semibold tracking-tight text-card-foreground">
              Actors involved
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {selected.actors.map((a) => (
                <span
                  key={a}
                  className="rounded-md border border-border bg-background px-2.5 py-1 text-xs text-card-foreground"
                >
                  {a}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}