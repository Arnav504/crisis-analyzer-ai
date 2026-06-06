import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, ArrowUpRight } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { caseStudies, incidents, domainClass } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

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
  return (
    <AppShell
      title="Case Studies"
      subtitle="Narrative analyses tying the corpus data to concrete decision moments. Each study links back to its anchor incident in the explorer."
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {caseStudies.map((cs) => {
          const inc = incidents.find((i) => i.id === cs.incidentId)!;
          return (
            <article
              key={cs.id}
              className="group flex flex-col rounded-lg border border-border bg-card p-5 transition-colors hover:border-ring/40"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                  {cs.id}
                </span>
                <span className={cn("rounded border px-1.5 py-0.5 text-[10px] font-medium", domainClass[inc.domain])}>
                  {inc.domain}
                </span>
              </div>
              <h3 className="mt-3 text-base font-semibold tracking-tight text-card-foreground">
                {cs.title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                {cs.excerpt}
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {cs.tags.map((t) => (
                  <span key={t} className="rounded border border-border bg-background px-1.5 py-0.5 text-[10px] text-muted-foreground">
                    {t}
                  </span>
                ))}
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-3">
                  <span>{cs.author}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {cs.readMins} min
                  </span>
                </div>
                <Link to="/incidents" className="inline-flex items-center gap-1 text-foreground hover:text-primary">
                  Anchor incident <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </AppShell>
  );
}