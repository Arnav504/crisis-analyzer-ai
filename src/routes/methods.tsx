import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import {
  ArrowRight,
  Search,
  AlertTriangle,
  Activity,
  BarChart3,
  FileText,
  SlidersHorizontal,
  Scale,
} from "lucide-react";

export const Route = createFileRoute("/methods")({
  head: () => ({
    meta: [
      { title: "Methods · Escalation Risk Lab" },
      {
        name: "description",
        content:
          "Methodology, data sources, model assumptions, and limitations behind the Escalation Risk Lab index.",
      },
    ],
  }),
  component: MethodsPage,
});

/* ------------------------------------------------------------------ */
/*  What the scores mean                                               */
/* ------------------------------------------------------------------ */

function ScoreExplanation() {
  return (
    <section className="rounded-lg border border-border bg-card p-6">
      <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
        01 · What the scores represent
      </h2>
      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="text-sm font-semibold text-card-foreground">
            Escalation Score
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            A 0–100 index that measures how quickly an incident could spiral
            from a localized event into a wider confrontation. It captures
            decision speed, the chance of misidentifying the actor, the time
            available for de-escalation, and how tightly allies are drawn in.
            A higher score means a narrower margin for error.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-card-foreground">
            Economic Spillover Score
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            A directional estimate (in USD billions) of how much economic
            value is at risk within roughly 30 days of the incident. It draws
            on commodity, equities, insurance, and trade-flow signals. It is not
            a point forecast; rather, it flags which incidents carry outsized
            market or supply-chain exposure.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Variables that affect each score                                   */
/* ------------------------------------------------------------------ */

const escalationVars = [
  {
    label: "Decision speed",
    desc: "How fast decision-makers must respond before the window for choice closes.",
  },
  {
    label: "Misattribution risk",
    desc: "The probability that an actor or intent is wrongly identified, triggering retaliatory moves.",
  },
  {
    label: "Escalation latency",
    desc: "The remaining time and diplomatic channels available to walk an incident back down.",
  },
  {
    label: "Public signaling",
    desc: "How much the incident is amplified in public or social media, constraining private bargaining.",
  },
  {
    label: "Allied coupling",
    desc: "The degree to which an ally is treaty-bound or politically pressured to join the response.",
  },
];

const spilloverVars = [
  {
    label: "Energy-market exposure",
    desc: "Share of global supply chains, LNG flows, or grid capacity that could be disrupted.",
  },
  {
    label: "Trade-flow density",
    desc: "Volume of goods and capital passing through the choke point in question.",
  },
  {
    label: "Financial-system coupling",
    desc: "Extent to which credit, FX, or derivative markets propagate shocks across borders.",
  },
  {
    label: "Regional stability multiplier",
    desc: "Existing political fragility that can magnify a localized event into broader instability.",
  },
];

function VariableList({
  title,
  icon: Icon,
  items,
}: {
  title: string;
  icon: React.ElementType;
  items: { label: string; desc: string }[];
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-semibold text-card-foreground">{title}</h3>
      </div>
      <ul className="mt-4 space-y-3">
        {items.map((v) => (
          <li key={v.label} className="flex gap-3">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            <div>
              <p className="text-sm font-medium text-card-foreground">
                {v.label}
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {v.desc}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ScoreVariables() {
  return (
    <section className="grid gap-4 md:grid-cols-2">
      <VariableList
        title="Escalation drivers"
        icon={AlertTriangle}
        items={escalationVars}
      />
      <VariableList
        title="Spillover drivers"
        icon={BarChart3}
        items={spilloverVars}
      />
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Visual score breakdown                                             */
/* ------------------------------------------------------------------ */

function BreakdownBar({
  label,
  baseline,
  ai,
}: {
  label: string;
  baseline: number;
  ai: number;
}) {
  const delta = ai - baseline;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-card-foreground">{label}</span>
        <span className="text-[11px] tabular-nums text-muted-foreground">
          Baseline {baseline} → AI {ai}
          <span
            className={`ml-1 font-semibold ${delta >= 0 ? "text-risk-high" : "text-risk-low"}`}
          >
            ({delta >= 0 ? "+" : ""}
            {delta})
          </span>
        </span>
      </div>
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="absolute left-0 top-0 h-full rounded-full bg-chart-2/70"
          style={{ width: `${baseline}%` }}
        />
        <div
          className="absolute top-0 h-full rounded-full bg-chart-1/70"
          style={{ left: `${baseline}%`, width: `${Math.abs(delta)}%` }}
        />
      </div>
    </div>
  );
}

function ScoreBreakdown() {
  return (
    <section className="rounded-lg border border-border bg-card p-6">
      <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
        02 · Score breakdown illustration
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Below is a representative decomposition of how the five escalation
        vectors shift between a human-only baseline and an AI-assisted loop.
        Values are illustrative.
      </p>
      <div className="mt-5 space-y-4">
        <BreakdownBar label="Decision speed" baseline={45} ai={78} />
        <BreakdownBar label="Misattribution risk" baseline={55} ai={88} />
        <BreakdownBar label="Escalation latency" baseline={40} ai={65} />
        <BreakdownBar label="Public signaling" baseline={50} ai={80} />
        <BreakdownBar label="Allied coupling" baseline={35} ai={55} />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Flow diagram                                                       */
/* ------------------------------------------------------------------ */

function FlowStep({
  icon: Icon,
  label,
  desc,
}: {
  icon: React.ElementType;
  label: string;
  desc: string;
}) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-muted">
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <p className="mt-2 text-sm font-semibold text-card-foreground">{label}</p>
      <p className="mt-1 max-w-[160px] text-xs leading-relaxed text-muted-foreground">
        {desc}
      </p>
    </div>
  );
}

function FlowDiagram() {
  return (
    <section className="rounded-lg border border-border bg-card p-6">
      <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
        03 · Analytical pipeline
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Every incident moves through the same four-stage pipeline. Analysts
        encode the event, score its inherent risk factors, apply a scenario
        adjustment (e.g., AI assistance, oversight strength), and produce a
        composite score.
      </p>
      <div className="mt-6 flex flex-wrap items-start justify-center gap-2 md:flex-nowrap md:gap-0">
        <FlowStep
          icon={FileText}
          label="Incident input"
          desc="Event metadata, actors, domain, and region are recorded."
        />
        <div className="flex h-10 items-center px-2 md:px-4">
          <ArrowRight className="h-4 w-4 text-muted-foreground/50" />
        </div>
        <FlowStep
          icon={Search}
          label="Risk factors"
          desc="Five escalation vectors and four spillover drivers are rated."
        />
        <div className="flex h-10 items-center px-2 md:px-4">
          <ArrowRight className="h-4 w-4 text-muted-foreground/50" />
        </div>
        <FlowStep
          icon={SlidersHorizontal}
          label="Scenario adjustment"
          desc="Detection speed, confidence, oversight, and uncertainty are tuned."
        />
        <div className="flex h-10 items-center px-2 md:px-4">
          <ArrowRight className="h-4 w-4 text-muted-foreground/50" />
        </div>
        <FlowStep
          icon={Scale}
          label="Score output"
          desc="Baseline and AI-assisted scores are computed and compared."
        />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Main page                                                          */
/* ------------------------------------------------------------------ */

function MethodsPage() {
  return (
    <AppShell
      title="Methods"
      subtitle="How the index is constructed, what the baseline vs. AI-assisted comparison means, and where the model breaks down."
    >
      <div className="space-y-4">
        {/* Disclaimer */}
        <div className="flex items-start gap-3 rounded-lg border border-dashed border-border bg-card/60 p-4">
          <Activity className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
          <p className="text-xs leading-relaxed text-muted-foreground">
            <span className="font-semibold text-card-foreground">
              Demonstration notice.
            </span>{" "}
            The current release uses structured mock data and illustrative logic.
            Scores are computed from simulated vectors for demonstration purposes
            only and are not derived from classified or proprietary intelligence
            feeds. Future versions may ingest validated open-source corpora.
          </p>
        </div>

        <ScoreExplanation />
        <ScoreVariables />
        <ScoreBreakdown />
        <FlowDiagram />

        {/* Scope + limitations footer */}
        <div className="grid gap-4 md:grid-cols-2">
          <section className="rounded-lg border border-border bg-card p-6">
            <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              04 · Scope
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-card-foreground">
              ERL studies incidents where AI-enabled systems plausibly altered
              the decision loop or information environment during a crisis. The
              corpus spans geopolitical, cyber, and energy domains. Incidents are
              selected when an AI system—whether recommendation, generative, or
              autonomous—was present in the escalation chain.
            </p>
          </section>
          <section className="rounded-lg border border-border bg-card p-6">
            <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              05 · Limitations
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-card-foreground">
              The model assumes approximately linear coupling between capability
              dials and escalation outcomes. It does not yet account for adversary
              adaptation, treaty effects, or non-rational behavior under stress.
              Spillover estimates are directional and should not be used as
              trading or policy triggers without additional expert review.
            </p>
          </section>
        </div>

        <aside className="grid gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Citation
            </div>
            <p className="mt-2 text-sm leading-relaxed text-card-foreground">
              Escalation Risk Lab. (2026). <em>ERL Mock Corpus v0.4</em>.
              Strategic Analysis Group.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Contributors
            </div>
            <ul className="mt-2 space-y-1.5 text-sm text-card-foreground">
              <li>Dr. M. Reyes — Indo-Pacific lead</li>
              <li>S. Okafor — Energy &amp; markets</li>
              <li>L. Bergström — Cyber &amp; attribution</li>
              <li>K. Tanaka — Modeling &amp; data</li>
            </ul>
          </div>
          <div className="rounded-lg border border-dashed border-border bg-card/60 p-6 text-xs leading-relaxed text-muted-foreground">
            All incidents, actors, and metrics in this demonstration are
            synthetic and intended for research and tooling evaluation only.
          </div>
        </aside>
      </div>
    </AppShell>
  );
}