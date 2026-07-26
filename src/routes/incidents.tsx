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
import { Search, ArrowUpRight } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { getIncidentsFeed } from "@/lib/api/incidents.functions";
import { severityClass, domainClass, type Incident, type Relevance } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/incidents")({
  loader: () => getIncidentsFeed(),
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

const ALL = "All";
const relevanceClass: Record<Relevance, string> = {
  High: "bg-risk-high/15 text-risk-high border-risk-high/30",
  Medium: "bg-risk-medium/15 text-risk-medium border-risk-medium/30",
  Low: "bg-muted text-muted-foreground border-border",
};

function uniq<T>(xs: T[]): T[] {
  return Array.from(new Set(xs));
}

function IncidentsPage() {
  const { incidents, mode, sourceLabel } = Route.useLoaderData();
  const [query, setQuery] = useState("");
  const [domain, setDomain] = useState<string>(ALL);
  const [region, setRegion] = useState<string>(ALL);
  const [sector, setSector] = useState<string>(ALL);
  const [severity, setSeverity] = useState<string>(ALL);
  const [year, setYear] = useState<string>(ALL);
  const [aiRel, setAiRel] = useState<string>(ALL);
  const [cyberRel, setCyberRel] = useState<string>(ALL);
  const [openId, setOpenId] = useState<string | null>(null);

  const regions = useMemo(() => uniq(incidents.map((i) => i.region)).sort(), [incidents]);
  const sectors = useMemo(() => uniq(incidents.map((i) => i.sector)).sort(), [incidents]);
  const years = useMemo(() => uniq(incidents.map((i) => i.date.slice(0, 4))).sort(), [incidents]);

  const filtered = useMemo(
    () =>
      incidents.filter((i) => {
        const q = query.trim().toLowerCase();
        return (
          (domain === ALL || i.domain === domain) &&
          (region === ALL || i.region === region) &&
          (sector === ALL || i.sector === sector) &&
          (severity === ALL || i.severity === severity) &&
          (year === ALL || i.date.startsWith(year)) &&
          (aiRel === ALL || i.aiRelevance === aiRel) &&
          (cyberRel === ALL || i.cyberRelevance === cyberRel) &&
          (q === "" ||
            i.name.toLowerCase().includes(q) ||
            i.country.toLowerCase().includes(q) ||
            i.region.toLowerCase().includes(q) ||
            i.id.toLowerCase().includes(q) ||
            i.actors.some((a) => a.toLowerCase().includes(q)))
        );
      }),
    [incidents, query, domain, region, sector, severity, year, aiRel, cyberRel],
  );

  const selected = useMemo(
    () => incidents.find((i) => i.id === openId) ?? null,
    [incidents, openId],
  );

  const resetFilters = () => {
    setQuery("");
    setDomain(ALL);
    setRegion(ALL);
    setSector(ALL);
    setSeverity(ALL);
    setYear(ALL);
    setAiRel(ALL);
    setCyberRel(ALL);
  };

  return (
    <AppShell
      title="Incident Explorer"
      subtitle="Filter the corpus across geography, sector, severity, and AI/cyber relevance. Click any row for the full risk profile."
      dataMode={mode}
      sourceLabel={sourceLabel}
    >
      <div className="space-y-4">
        {/* Filter bar */}
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex flex-col gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search incidents by name, country, actor, region or ID…"
                className="w-full rounded-md border border-border bg-background py-2 pl-9 pr-3 text-sm placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-7">
              <FilterSelect
                label="Geography"
                value={region}
                onChange={setRegion}
                options={regions}
              />
              <FilterSelect label="Sector" value={sector} onChange={setSector} options={sectors} />
              <FilterSelect
                label="Domain"
                value={domain}
                onChange={setDomain}
                options={["Geopolitical", "Cyber", "Energy"]}
              />
              <FilterSelect
                label="Severity"
                value={severity}
                onChange={setSeverity}
                options={["Low", "Medium", "High", "Critical"]}
              />
              <FilterSelect label="Year" value={year} onChange={setYear} options={years} />
              <FilterSelect
                label="AI relevance"
                value={aiRel}
                onChange={setAiRel}
                options={["High", "Medium", "Low"]}
              />
              <FilterSelect
                label="Cyber relevance"
                value={cyberRel}
                onChange={setCyberRel}
                options={["High", "Medium", "Low"]}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="text-xs text-muted-foreground">
                Showing <span className="font-mono text-foreground">{filtered.length}</span> of{" "}
                <span className="font-mono text-foreground">{incidents.length}</span> incidents
              </div>
              <button
                onClick={resetFilters}
                className="rounded-md border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                Reset filters
              </button>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-left text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  <th className="px-4 py-2.5">Incident</th>
                  <th className="px-3 py-2.5">Domain</th>
                  <th className="px-3 py-2.5">Geography</th>
                  <th className="px-3 py-2.5">Sector</th>
                  <th className="px-3 py-2.5">Date</th>
                  <th className="px-3 py-2.5 text-right">Baseline</th>
                  <th className="px-3 py-2.5 text-right">AI-assisted</th>
                  <th className="px-3 py-2.5 text-right">Δ</th>
                  <th className="px-3 py-2.5 text-right">Spillover</th>
                  <th className="px-3 py-2.5">Severity</th>
                  <th className="px-2 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((i) => {
                  const delta = i.aiAssistedRisk - i.baselineRisk;
                  return (
                    <tr
                      key={i.id}
                      onClick={() => setOpenId(i.id)}
                      className="cursor-pointer transition-colors hover:bg-muted/40"
                    >
                      <td className="px-4 py-3">
                        <div className="font-medium text-card-foreground">{i.name}</div>
                        <div className="font-mono text-[11px] text-muted-foreground">{i.id}</div>
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={cn(
                            "rounded border px-1.5 py-0.5 text-[10px] font-medium",
                            domainClass[i.domain],
                          )}
                        >
                          {i.domain}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-card-foreground">
                        <div>{i.country}</div>
                        <div className="text-[11px] text-muted-foreground">{i.region}</div>
                      </td>
                      <td className="px-3 py-3 text-card-foreground">{i.sector}</td>
                      <td className="px-3 py-3 font-mono text-[12px] text-muted-foreground">
                        {i.date}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-card-foreground">
                        {i.baselineRisk}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-card-foreground">
                        {i.aiAssistedRisk}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-risk-high">+{delta}</td>
                      <td className="px-3 py-3 text-right font-mono text-card-foreground">
                        ${i.economicSpillover.toFixed(1)}B
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={cn(
                            "rounded border px-1.5 py-0.5 text-[10px] font-medium",
                            severityClass[i.severity],
                          )}
                        >
                          {i.severity}
                        </span>
                      </td>
                      <td className="px-2 py-3 text-right text-muted-foreground">
                        <ArrowUpRight className="ml-auto h-4 w-4" />
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={11}
                      className="px-4 py-10 text-center text-sm text-muted-foreground"
                    >
                      No incidents match the current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Sheet open={!!selected} onOpenChange={(o) => !o && setOpenId(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
          {selected && <IncidentDetail incident={selected} />}
        </SheetContent>
      </Sheet>
    </AppShell>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <div>
      <div className="mb-1 text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </div>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="h-8 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>All</SelectItem>
          {options.map((o) => (
            <SelectItem key={o} value={o}>
              {o}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function IncidentDetail({ incident }: { incident: Incident }) {
  const delta = incident.aiAssistedRisk - incident.baselineRisk;
  return (
    <>
      <SheetHeader className="space-y-2 pr-8 text-left">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={cn(
              "rounded border px-1.5 py-0.5 text-[10px] font-medium",
              domainClass[incident.domain],
            )}
          >
            {incident.domain}
          </span>
          <span
            className={cn(
              "rounded border px-1.5 py-0.5 text-[10px] font-medium",
              severityClass[incident.severity],
            )}
          >
            {incident.severity}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            {incident.id} · {incident.date}
          </span>
        </div>
        <SheetTitle className="text-lg leading-tight">{incident.name}</SheetTitle>
        <SheetDescription className="text-sm leading-relaxed text-muted-foreground">
          {incident.summary}
        </SheetDescription>
      </SheetHeader>

      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Baseline" value={incident.baselineRisk} />
        <Stat label="AI-assisted" value={incident.aiAssistedRisk} valueClass="text-risk-high" />
        <Stat label="Escalation Δ" value={`+${delta}`} valueClass="text-risk-high" />
        <Stat label="Spillover" value={`$${incident.economicSpillover.toFixed(1)}B`} />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Meta label="Geography" value={`${incident.country}`} sub={incident.region} />
        <Meta label="Sector" value={incident.sector} />
        <Meta
          label="AI relevance"
          value={
            <span
              className={cn(
                "rounded border px-1.5 py-0.5 text-[10px] font-medium",
                relevanceClass[incident.aiRelevance],
              )}
            >
              {incident.aiRelevance}
            </span>
          }
        />
        <Meta
          label="Cyber relevance"
          value={
            <span
              className={cn(
                "rounded border px-1.5 py-0.5 text-[10px] font-medium",
                relevanceClass[incident.cyberRelevance],
              )}
            >
              {incident.cyberRelevance}
            </span>
          }
        />
      </div>

      <Section title="Key risk factors">
        <ul className="space-y-1.5">
          {incident.keyRiskFactors.map((f) => (
            <li key={f} className="flex items-start gap-2 text-sm text-card-foreground">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-risk-high" />
              {f}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Actors">
        <div className="flex flex-wrap gap-1.5">
          {incident.actors.map((a) => (
            <span
              key={a}
              className="rounded-md border border-border bg-background px-2 py-1 text-xs text-card-foreground"
            >
              {a}
            </span>
          ))}
        </div>
      </Section>

      <Section title="14-day risk trajectory" subtitle="Baseline vs. AI-assisted index, T+0 → T+13">
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={incident.timeline} margin={{ top: 6, right: 6, left: -22, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="day"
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
              <Tooltip
                contentStyle={{
                  background: "var(--popover)",
                  border: "1px solid var(--border)",
                  borderRadius: 6,
                  fontSize: 12,
                }}
              />
              <Line
                type="monotone"
                dataKey="baseline"
                stroke="var(--chart-1)"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="ai"
                stroke="var(--chart-4)"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Section>

      <Section title="Escalation vectors" subtitle="Comparative profile across five drivers">
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={incident.vectors} outerRadius="75%">
              <PolarGrid stroke="var(--border)" />
              <PolarAngleAxis
                dataKey="name"
                tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
              />
              <Radar
                dataKey="baseline"
                stroke="var(--chart-1)"
                fill="var(--chart-1)"
                fillOpacity={0.25}
              />
              <Radar
                dataKey="ai"
                stroke="var(--chart-4)"
                fill="var(--chart-4)"
                fillOpacity={0.25}
              />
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
      </Section>
    </>
  );
}

function Stat({
  label,
  value,
  valueClass,
}: {
  label: string;
  value: React.ReactNode;
  valueClass?: string;
}) {
  return (
    <div className="rounded-md border border-border bg-background p-3">
      <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </div>
      <div className={cn("mt-1 font-mono text-lg font-semibold text-card-foreground", valueClass)}>
        {value}
      </div>
    </div>
  );
}

function Meta({ label, value, sub }: { label: string; value: React.ReactNode; sub?: string }) {
  return (
    <div>
      <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </div>
      <div className="mt-1 text-sm text-card-foreground">{value}</div>
      {sub && <div className="text-[11px] text-muted-foreground">{sub}</div>}
    </div>
  );
}

function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-6">
      <div className="text-sm font-semibold tracking-tight text-card-foreground">{title}</div>
      {subtitle && <div className="text-xs text-muted-foreground">{subtitle}</div>}
      <div className="mt-3">{children}</div>
    </div>
  );
}
