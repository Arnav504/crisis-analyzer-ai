import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { getIncidentsFeed } from "@/lib/api/incidents.functions";
import {
  Shield,
  Database,
  Eye,
  Activity,
  CheckCircle2,
  Info,
  Code2,
  Package,
  FileWarning,
} from "lucide-react";

export const Route = createFileRoute("/trust")({
  loader: () => getIncidentsFeed(),
  head: () => ({
    meta: [
      { title: "Trust · Escalation Risk Lab" },
      {
        name: "description",
        content:
          "Honest security posture, data practices, and architecture of the Escalation Risk Lab portfolio demonstration.",
      },
    ],
  }),
  component: TrustPage,
});

const controls = [
  {
    name: "Synthetic data only",
    detail:
      "All incidents, scores, and case studies are mock data in src/lib/mock-data.ts. Nothing is collected from visitors.",
  },
  {
    name: "No authentication surface",
    detail:
      "There is no login, session store, or user account system — shrinking the attack surface for this demo.",
  },
  {
    name: "Client-side scoring",
    detail:
      "Escalation math runs in the browser via a pure module (src/lib/scoring.ts). No live intel APIs or model endpoints.",
  },
  {
    name: "Swappable incident feed",
    detail:
      "DATA_MODE=mock|replay selects the corpus via getIncidentsFeed / GET /api/incidents. Replay reads a local JSON or CSV dump — not a production SIEM.",
  },
  {
    name: "Server-only config pattern",
    detail:
      "Secrets would live in *.server.ts modules so they are not bundled to the client. None are required today.",
  },
  {
    name: "Supply-chain delay (Bun)",
    detail:
      "bunfig.toml sets minimumReleaseAge = 86400 to reduce risk from brand-new dependency publishes.",
  },
  {
    name: "Unit-tested scoring engine",
    detail: "Core score / spillover / explanation logic is covered by Vitest (bun run test).",
  },
];

function ScopeBanner() {
  return (
    <section className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-6">
      <div className="flex items-start gap-3">
        <FileWarning className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <div>
          <h2 className="text-sm font-semibold text-card-foreground">
            Portfolio demonstration — not an operational platform
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Escalation Risk Lab is a research-style UI for exploring how AI-enabled systems can
            change crisis escalation risk. It does{" "}
            <strong className="font-medium text-card-foreground">not</strong> connect to real threat
            feeds, cloud backends (e.g. Supabase), or third-party security platforms. Claims below
            describe what this repository actually implements.
          </p>
        </div>
      </div>
    </section>
  );
}

function PostureOverview() {
  return (
    <section className="rounded-lg border border-border bg-card p-6">
      <div className="flex items-center gap-2">
        <Shield className="h-4 w-4 text-primary" />
        <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          01 · Security posture (as built)
        </h2>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-card-foreground">
        Risk is kept low by design: a narrow feature set, no PII, and no privileged integrations.
        The controls below are present in this codebase — not aspirational scanner badges for
        services that are not wired up.
      </p>
      <ul className="mt-4 space-y-2">
        {controls.map((c) => (
          <li
            key={c.name}
            className="flex items-start gap-3 rounded-md border border-border bg-muted/40 px-4 py-3"
          >
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-risk-low" />
            <div>
              <div className="text-sm font-medium text-card-foreground">{c.name}</div>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{c.detail}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ThreatModel() {
  return (
    <section className="rounded-lg border border-border bg-card p-6">
      <div className="flex items-center gap-2">
        <Activity className="h-4 w-4 text-primary" />
        <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          02 · What this demo is / is not
        </h2>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-md border border-border bg-muted/40 p-4">
          <div className="flex items-center gap-2">
            <Code2 className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs font-medium text-card-foreground">In scope</span>
          </div>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-muted-foreground">
            <li>· Illustrative escalation scoring &amp; spillover channels</li>
            <li>· Synthetic cyber / geo / energy incident corpus</li>
            <li>· Transparent methods &amp; limitations pages</li>
            <li>· Local theme preference in localStorage</li>
          </ul>
        </div>
        <div className="rounded-md border border-border bg-muted/40 p-4">
          <div className="flex items-center gap-2">
            <Eye className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs font-medium text-card-foreground">Out of scope</span>
          </div>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-muted-foreground">
            <li>· Live intelligence, SIEM, or threat-intel ingestion</li>
            <li>· AuthN / AuthZ, multi-tenant data, or RLS policies</li>
            <li>· Guaranteed vulnerability scanning or pentest certification</li>
            <li>· Production decision-support or policy recommendations</li>
          </ul>
        </div>
      </div>
      <div className="mt-4 flex items-start gap-2 rounded-md border border-dashed border-border bg-card/60 p-3">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        <p className="text-xs leading-relaxed text-muted-foreground">
          If this project later adds a backend, auth, or external connectors, this page should be
          updated with concrete controls (CSP, dependency CI, secrets handling) rather than template
          scanner language.
        </p>
      </div>
    </section>
  );
}

function DataAndArchitecture() {
  return (
    <section className="grid gap-4 md:grid-cols-2">
      <div className="rounded-lg border border-border bg-card p-6">
        <div className="flex items-center gap-2">
          <Database className="h-3.5 w-3.5 text-muted-foreground" />
          <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            03 · Data handling
          </h2>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-card-foreground">
          No personal data is collected, stored, or transmitted. There is no analytics telemetry and
          no session tracking beyond an optional theme key (
          <code className="font-mono text-xs">erl-theme</code>) in localStorage. Scores are
          illustrative indices, not forecasts.
        </p>
      </div>
      <div className="rounded-lg border border-border bg-card p-6">
        <div className="flex items-center gap-2">
          <Package className="h-3.5 w-3.5 text-muted-foreground" />
          <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            04 · Architecture
          </h2>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-card-foreground">
          Built with TanStack Start (SSR shell) + React. Incidents load through{" "}
          <code className="font-mono text-xs">getIncidentsFeed</code> /{" "}
          <code className="font-mono text-xs">GET /api/incidents</code>, switched by{" "}
          <code className="font-mono text-xs">DATA_MODE</code> (
          <code className="font-mono text-xs">mock</code> or{" "}
          <code className="font-mono text-xs">replay</code>). Scoring stays client-side. SSR error
          middleware avoids leaking stack traces to end users on catastrophic failures.
        </p>
      </div>
    </section>
  );
}

function TrustPage() {
  const { mode, sourceLabel } = Route.useLoaderData();
  return (
    <AppShell
      title="Trust"
      subtitle="What this demonstration actually does with data and security — stated honestly for technical reviewers."
      dataMode={mode}
      sourceLabel={sourceLabel}
    >
      <div className="space-y-4">
        <ScopeBanner />
        <PostureOverview />
        <ThreatModel />
        <DataAndArchitecture />
      </div>
    </AppShell>
  );
}
