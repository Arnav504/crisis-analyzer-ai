import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";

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

const sections = [
  { title: "01 · Scope", body: "ERL studies incidents where AI-enabled systems plausibly altered the decision loop or information environment during a crisis. The corpus spans geopolitical, cyber, and energy domains." },
  { title: "02 · Risk index", body: "Each incident is scored on a 0–100 escalation index along five vectors: decision speed, misattribution, escalation latency, public signaling, and allied coupling. Scores are normalized so cross-domain comparison is approximate." },
  { title: "03 · Baseline vs. AI-assisted", body: "Baseline reflects a counterfactual human-only loop reconstructed by analysts. AI-assisted reflects the observed trajectory with automated/generative systems in play. The delta isolates the marginal contribution of AI capability." },
  { title: "04 · Economic spillover", body: "Spillover figures are modeled estimates expressed in USD billions, drawing on commodity, equities, and insurance signals around T+30 days. They are directional, not point forecasts." },
  { title: "05 · Limitations", body: "All data in this demonstration is synthetic. The model assumes linear coupling between capability dials and does not account for adversary adaptation, treaty effects, or non-rational behavior under stress." },
];

function MethodsPage() {
  return (
    <AppShell
      title="Methods"
      subtitle="How the index is constructed, what the baseline vs. AI-assisted comparison means, and where the model breaks down."
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          {sections.map((s) => (
            <section key={s.title} className="rounded-lg border border-border bg-card p-6">
              <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                {s.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-card-foreground">{s.body}</p>
            </section>
          ))}
        </div>
        <aside className="space-y-4">
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">Citation</div>
            <p className="mt-2 text-sm leading-relaxed text-card-foreground">
              Escalation Risk Lab. (2026). <em>ERL Mock Corpus v0.4</em>. Strategic Analysis Group.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">Contributors</div>
            <ul className="mt-2 space-y-1.5 text-sm text-card-foreground">
              <li>Dr. M. Reyes — Indo-Pacific lead</li>
              <li>S. Okafor — Energy &amp; markets</li>
              <li>L. Bergström — Cyber &amp; attribution</li>
              <li>K. Tanaka — Modeling &amp; data</li>
            </ul>
          </div>
          <div className="rounded-lg border border-dashed border-border bg-card/60 p-6 text-xs leading-relaxed text-muted-foreground">
            All incidents, actors, and metrics in this demonstration are synthetic and intended for research and tooling evaluation only.
          </div>
        </aside>
      </div>
    </AppShell>
  );
}