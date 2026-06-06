import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BookOpen,
  ArrowUpRight,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  Activity,
  ChevronRight,
  X,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { incidents, domainClass } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

interface FeaturedCase {
  id: string;
  title: string;
  incidentId: string;
  author: string;
  readMins: number;
  excerpt: string;
  tags: string[];
  whatHappened: string;
  whyAiMatters: string;
  escalationRisks: string[];
  economicSpillovers: string[];
  policyInsight: string;
}

const featuredCases: FeaturedCase[] = [
  {
    id: "CS-101",
    title: "Red Sea Tanker Swarm: When ML Targeting Met Maritime Insurance",
    incidentId: "INC-2308",
    author: "Dr. A. Chen",
    readMins: 8,
    excerpt:
      "A coordinated UAV swarm guided by machine-learning target-selection models struck a tanker convoy in the Bab-el-Mandeb, forcing a Cape reroute and a 38% freight-rate spike.",
    tags: ["Shipping", "ML targeting", "Maritime risk"],
    whatHappened:
      "On 2 April 2026, a non-state militia launched a coordinated swarm of twenty-three commercial-grade UAVs against a convoy of four product tankers transiting the Bab-el-Mandeb strait. The attack damaged two vessels and forced an immediate reroute via the Cape of Good Hope, adding 12–14 days to European transit times. Coalition naval forces intercepted a portion of the swarm, but the remainder achieved visual acquisition and strike authorization through a distributed command link.",
    whyAiMatters:
      "The swarm employed ML models trained on historical AIS traffic data to prioritize high-value targets and time strikes for maximum logistics disruption. Target identification, swarm coordination, and evasion routing were algorithmically optimized; human operators retained go/no-go authority, but the loop was compressed to under four minutes. Conventional radar threat libraries, designed for single-platform engagements, flagged the swarm as anomalous but failed to assign a priority vector before impact.",
    escalationRisks: [
      "Response windows for coalition naval forces compressed from hours to minutes",
      "Misattribution risk due to commercial off-the-shelf components and third-country parts",
      "Potential for tit-for-tat strikes on port infrastructure in Houthi-held or contested zones",
      "Allied coordination lag between national rules of engagement and real-time swarm dynamics",
    ],
    economicSpillovers: [
      "Freight rates for Suez–Europe routes spiked 38% within 48 hours",
      "Marine war-risk premiums for Red Sea transits tripled, with some markets declining coverage",
      "Container backlog at Jeddah and Djibouti created downstream EU retail shortages",
      "Brent crude front-month rose $4.20/bbl on reroute fuel-demand estimates",
    ],
    policyInsight:
      "Maritime corridors currently lack a shared AI-threat classification framework. A standing NATO–IMO coordination cell for real-time swarm-pattern detection and attribution could compress response latency and stabilize insurance markets before secondary shocks propagate.",
  },
  {
    id: "CS-102",
    title: "Polymorphic Grid Ransomware: Generative Malware Hits European TSOs",
    incidentId: "INC-2056",
    author: "S. Okafor",
    readMins: 10,
    excerpt:
      "Generative agents tuned polymorphic ransomware that simultaneously compromised three European transmission operators, outpacing human threat-intel analysts for 72 hours.",
    tags: ["Critical infrastructure", "Generative malware", "TSO"],
    whatHappened:
      "On 2 December 2025, polymorphic ransomware tuned by generative agents simultaneously compromised transmission system operators in Germany, France, and Italy. The malware adapted its encryption signatures and lateral-movement patterns in real time, evading conventional endpoint detection for 72 hours. By the time human analysts isolated the strain, cross-border load-balancing algorithms had already triggered protective brownouts affecting an estimated 2.3 million households.",
    whyAiMatters:
      "Generative models produced novel encryption payloads, social-engineering lures, and network-reconnaissance scripts at machine speed. Static threat-intel feeds updated every 6–12 hours were operationally obsolete within 90 minutes. Incident-response playbooks designed for known malware families failed because the generative layer continuously rewrote indicators of compromise, forcing responders into manual forensic recovery.",
    escalationRisks: [
      "Cross-border load-balancing failures created cascading brownouts across five member states",
      "Attribution uncertainty delayed coordinated EU Cyber Sanctions response by 96 hours",
      "Public and political pressure to invoke cyber-retaliation authorities before forensic confirmation",
      "Risk of misdirected countermeasures against infrastructure misidentified as hostile",
    ],
    economicSpillovers: [
      "Industrial production losses in affected zones estimated at €4.1 billion over 14 days",
      "Carbon credit prices surged as reserve coal plants restarted to cover baseload gaps",
      "Cross-border electricity arbitrage profits collapsed due to interconnector derating",
      "Cyber-insurance renewals for critical infrastructure saw 60–90% premium increases",
    ],
    policyInsight:
      "European TSOs require federated, AI-driven anomaly detection with mandatory cross-border telemetry sharing. National operational silos grant adaptive malware a 24–36 hour structural advantage that no single country can close unilaterally.",
  },
  {
    id: "CS-103",
    title: "Sanctions Shockwave: Algorithmic FX and the Speed of Economic Warfare",
    incidentId: "INC-2271",
    author: "L. Bergström",
    readMins: 9,
    excerpt:
      "Secondary sanctions triggered an algorithmic FX liquidity event in which AI-driven hedging deleveraged correlated EM exposures within 90 seconds, outpacing policy guardrails.",
    tags: ["Sanctions", "FX markets", "Algorithmic response"],
    whatHappened:
      "On 11 February 2026, OFAC announced secondary sanctions on a network of third-country banks suspected of facilitating sanctions evasion. Within 90 seconds of the press release, AI-driven hedging algorithms at major FX market makers began deleveraging ruble and correlated emerging-market exposures. The resulting liquidity gap triggered circuit breakers in three frontier-market bourses and forced central banks in two jurisdictions to suspend convertibility for 48 hours.",
    whyAiMatters:
      "On both sides of the sanctions regime, AI-assisted intelligence systems modelled counterparty and beneficial-ownership networks in real time. Enforcement AI identified hidden ownership links and predicted evasion reroutes; evasion AI rerouted trade finance through non-sanctioned intermediaries before human analysts could validate the network topology. The result was a speed asymmetry: algorithmic response measured in seconds, policy deliberation measured in days.",
    escalationRisks: [
      "Flash-crash dynamics in thin EM FX markets amplified by correlated algorithmic stops",
      "Retaliatory capital controls trapped foreign portfolio assets and deepened investor flight",
      "Diplomatic friction with third countries whose banks were inadvertently caught in secondary sanctions",
      "Risk of competitive devaluation spirals if multiple EMs impose parallel capital controls",
    ],
    economicSpillovers: [
      "$27.9 billion in cross-asset contagion within 48 hours of the announcement",
      "Sovereign CDS spreads widened 140–220 basis points across five frontier markets",
      "Commodity trade finance froze, delaying grain and fertilizer shipments by 3–6 weeks",
      "Cross-border correspondent banking relationships reduced by 12% in targeted corridors",
    ],
    policyInsight:
      "Sanctions design must now incorporate algorithmic-response modelling as a core input. A 90-second market reaction renders traditional 24-hour grace periods operationally meaningless; policymakers need real-time market-impact simulations tied to the same release timeline as the sanctions themselves.",
  },
];

export const Route = createFileRoute("/case-studies")({
  head: () => ({
    meta: [
      { title: "Case Studies · Escalation Risk Lab" },
      {
        name: "description",
        content:
          "In-depth case studies on how AI-enabled systems have shifted escalation dynamics across recent incidents.",
      },
    ],
  }),
  component: CaseStudiesPage,
});

function CaseStudiesPage() {
  const [openCase, setOpenCase] = useState<FeaturedCase | null>(null);

  return (
    <AppShell
      title="Case Studies"
      subtitle="Featured narrative analyses tying corpus incidents to concrete decision moments, escalation pathways, and policy implications."
    >
      <div className="grid gap-6 lg:grid-cols-3">
        {featuredCases.map((cs) => {
          const inc = incidents.find((i) => i.id === cs.incidentId);
          return (
            <button
              key={cs.id}
              onClick={() => setOpenCase(cs)}
              className={cn(
                "group flex flex-col rounded-xl border border-border bg-card text-left shadow-sm transition-all",
                "hover:border-ring/40 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-ring"
              )}
            >
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                    {cs.id}
                  </span>
                  {inc && (
                    <span
                      className={cn(
                        "rounded border px-1.5 py-0.5 text-[10px] font-medium",
                        domainClass[inc.domain]
                      )}
                    >
                      {inc.domain}
                    </span>
                  )}
                </div>
                <h3 className="mt-3 text-base font-semibold tracking-tight text-card-foreground">
                  {cs.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {cs.excerpt}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {cs.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded border border-border bg-background px-1.5 py-0.5 text-[10px] text-muted-foreground"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-border px-6 py-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-3">
                  <span>{cs.author}</span>
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="h-3 w-3" /> {cs.readMins} min
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-foreground transition-colors group-hover:text-primary">
                  Read analysis <ChevronRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {openCase && (
        <CaseStudySheet cs={openCase} onClose={() => setOpenCase(null)} />
      )}
    </AppShell>
  );
}

function CaseStudySheet({
  cs,
  onClose,
}: {
  cs: FeaturedCase;
  onClose: () => void;
}) {
  const inc = incidents.find((i) => i.id === cs.incidentId);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 flex h-full w-full flex-col border-l border-border bg-background shadow-2xl sm:max-w-xl md:max-w-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-border px-6 py-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                {cs.id}
              </span>
              {inc && (
                <span
                  className={cn(
                    "rounded border px-1.5 py-0.5 text-[10px] font-medium",
                    domainClass[inc.domain]
                  )}
                >
                  {inc.domain}
                </span>
              )}
            </div>
            <h2 className="mt-2 text-lg font-semibold tracking-tight text-foreground">
              {cs.title}
            </h2>
            <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
              <span>{cs.author}</span>
              <span className="inline-flex items-center gap-1">
                <BookOpen className="h-3 w-3" /> {cs.readMins} min read
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="ml-4 rounded-md p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Close panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {inc && (
            <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatPill
                label="Baseline"
                value={`${inc.baselineRisk}`}
                tone="muted"
              />
              <StatPill
                label="AI-Assisted"
                value={`${inc.aiAssistedRisk}`}
                tone="accent"
              />
              <StatPill
                label="Delta"
                value={`+${inc.aiAssistedRisk - inc.baselineRisk}`}
                tone="high"
              />
              <StatPill
                label="Spillover"
                value={`$${inc.economicSpillover}B`}
                tone="muted"
              />
            </div>
          )}

          <Section icon={Activity} title="What Happened">
            <p className="text-sm leading-relaxed text-muted-foreground">
              {cs.whatHappened}
            </p>
          </Section>

          <Section icon={Lightbulb} title="Why AI Matters">
            <p className="text-sm leading-relaxed text-muted-foreground">
              {cs.whyAiMatters}
            </p>
          </Section>

          <Section icon={AlertTriangle} title="Escalation Risks">
            <ul className="space-y-2">
              {cs.escalationRisks.map((risk, idx) => (
                <li
                  key={idx}
                  className="flex gap-2 text-sm text-muted-foreground"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-risk-high" />
                  <span>{risk}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section icon={TrendingUp} title="Economic Spillovers">
            <ul className="space-y-2">
              {cs.economicSpillovers.map((item, idx) => (
                <li
                  key={idx}
                  className="flex gap-2 text-sm text-muted-foreground"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-chart-2" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Section>

          <div className="mt-6 rounded-lg border border-border bg-muted/40 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Lightbulb className="h-4 w-4 text-primary" />
              Policy Insight
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {cs.policyInsight}
            </p>
          </div>

          {inc && (
            <div className="mt-6">
              <Link
                to="/incidents"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
              >
                View anchor incident in Explorer
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-6">
      <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <Icon className="h-4 w-4 text-muted-foreground" />
        {title}
      </div>
      <div className="mt-2">{children}</div>
    </div>
  );
}

function StatPill({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "muted" | "accent" | "high";
}) {
  const toneClass =
    tone === "accent"
      ? "text-primary"
      : tone === "high"
        ? "text-risk-high"
        : "text-foreground";
  return (
    <div className="rounded-lg border border-border bg-card p-3 text-center">
      <div className={cn("text-lg font-semibold tracking-tight", toneClass)}>
        {value}
      </div>
      <div className="mt-0.5 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </div>
    </div>
  );
}
