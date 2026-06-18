import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import {
  Shield,
  ScanLine,
  Database,
  Eye,
  Activity,
  CheckCircle2,
  Info,
} from "lucide-react";

export const Route = createFileRoute("/trust")({
  head: () => ({
    meta: [
      { title: "Trust · Escalation Risk Lab" },
      {
        name: "description",
        content:
          "Security scanning approach, current scan results, data practices, and architecture of the Escalation Risk Lab demonstration.",
      },
    ],
  }),
  component: TrustPage,
});

/* ------------------------------------------------------------------ */
/*  Security scanning overview                                         */
/* ------------------------------------------------------------------ */

function ScanOverview() {
  return (
    <section className="rounded-lg border border-border bg-card p-6">
      <div className="flex items-center gap-2">
        <ScanLine className="h-4 w-4 text-primary" />
        <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          01 · How security scanning works
        </h2>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-card-foreground">
        The Escalation Risk Lab is evaluated by automated security scanners that
        run on the project codebase and its connected services. These scanners
        look for common vulnerability patterns, dependency issues, missing access
        controls, and configuration gaps. Scan results are reviewed before each
        release and any actionable finding is triaged and resolved.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-md border border-border bg-muted/40 p-4">
          <div className="flex items-center gap-2">
            <Shield className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs font-medium text-card-foreground">Agent security</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Static analysis of source code for injection risks, unsafe eval, and leaked secrets.
          </p>
        </div>
        <div className="rounded-md border border-border bg-muted/40 p-4">
          <div className="flex items-center gap-2">
            <Shield className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs font-medium text-card-foreground">Connector scan</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Checks integrated services (e.g., Wiz) for misconfigurations and exposed resources.
          </p>
        </div>
        <div className="rounded-md border border-border bg-muted/40 p-4">
          <div className="flex items-center gap-2">
            <Database className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs font-medium text-card-foreground">Supabase posture</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Row-level security, exposed tables, and authentication configuration review.
          </p>
        </div>
        <div className="rounded-md border border-border bg-muted/40 p-4">
          <div className="flex items-center gap-2">
            <Eye className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs font-medium text-card-foreground">Trust surface</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Verifies that a customer-facing trust page exists and explains current controls.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Current scan results                                                 */
/* ------------------------------------------------------------------ */

const scanners = [
  { name: "Agent security", status: "No actionable findings" },
  { name: "Connector security scan", status: "No actionable findings" },
  { name: "Supabase backend", status: "No actionable findings" },
  { name: "Supabase (Lovable Cloud)", status: "No actionable findings" },
];

function ScanResults() {
  return (
    <section className="rounded-lg border border-border bg-card p-6">
      <div className="flex items-center gap-2">
        <Activity className="h-4 w-4 text-primary" />
        <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          02 · Current scan results
        </h2>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-card-foreground">
        The most recent security scan completed across all configured
        scanners. At the time of scan, no actionable findings were reported.
        This reflects the current demonstration state; future releases with
        backend or authentication features will be rescanned before deployment.
      </p>
      <ul className="mt-4 space-y-2">
        {scanners.map((s) => (
          <li
            key={s.name}
            className="flex items-center justify-between rounded-md border border-border bg-muted/40 px-4 py-3"
          >
            <span className="text-sm text-card-foreground">{s.name}</span>
            <span className="flex items-center gap-1.5 text-xs text-risk-low">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {s.status}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-start gap-2 rounded-md border border-dashed border-border bg-card/60 p-3">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        <p className="text-xs leading-relaxed text-muted-foreground">
          Scanner results are point-in-time snapshots. They do not guarantee the
          absence of all vulnerabilities, especially those requiring dynamic or
          manual penetration testing. This page is maintained by the project owner
          as editable content and is not independently verified or certified.
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Data & privacy                                                       */
/* ------------------------------------------------------------------ */

function DataPrivacy() {
  return (
    <section className="grid gap-4 md:grid-cols-2">
      <div className="rounded-lg border border-border bg-card p-6">
        <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          03 · Data handling
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-card-foreground">
          This demonstration does not collect, store, or transmit personal data.
          All incident records, scores, and case studies are synthetic mock data
          generated for research and tooling evaluation. There is no user
          authentication, no session tracking, and no analytics telemetry.
        </p>
      </div>
      <div className="rounded-lg border border-border bg-card p-6">
        <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          04 · Architecture
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-card-foreground">
          The application is delivered as a static client-side build. It runs
          entirely in the browser and does not rely on a live backend for core
          functionality. When backend services are added in future versions,
          access controls and data handling practices will be documented here.
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Main page                                                            */
/* ------------------------------------------------------------------ */

function TrustPage() {
  return (
    <AppShell
      title="Trust"
      subtitle="Security scanning approach, current findings, data practices, and the architecture behind this demonstration."
    >
      <div className="space-y-4">
        <ScanOverview />
        <ScanResults />
        <DataPrivacy />
      </div>
    </AppShell>
  );
}
