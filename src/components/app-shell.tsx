import { Link, useRouterState } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  Search,
  SlidersHorizontal,
  BookOpen,
  FlaskConical,
  ShieldCheck,
  Menu,
  X,
  Moon,
  Sun,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { useTheme } from "./theme-provider";
import { cn } from "@/lib/utils";
import { feedMonitorLabel, type DataMode } from "@/lib/incident-feed";

const nav = [
  { to: "/", label: "Overview", icon: LayoutDashboard, group: "analysis" },
  { to: "/incidents", label: "Incident Explorer", icon: Search, group: "analysis" },
  {
    to: "/simulator",
    label: "Scenario Simulator",
    icon: SlidersHorizontal,
    group: "analysis",
    featured: true,
  },
  { to: "/case-studies", label: "Case Studies", icon: BookOpen, group: "research" },
  { to: "/methods", label: "Methods", icon: FlaskConical, group: "research" },
  { to: "/trust", label: "Trust", icon: ShieldCheck, group: "research" },
] as const;

export function AppShell({
  title,
  subtitle,
  children,
  actions,
  dataMode = "mock",
  sourceLabel = "ERL Mock Corpus",
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  actions?: ReactNode;
  dataMode?: DataMode;
  sourceLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { theme, toggle } = useTheme();
  const datasetHint =
    dataMode === "replay"
      ? "Sanitized replay dump loaded via DATA_MODE."
      : "Synthetic data for research demonstration.";

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-transform lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center gap-2.5 border-b border-sidebar-border px-5">
          <div className="flex h-7 w-7 items-center justify-center rounded-sm border border-sidebar-border/80 bg-sidebar-accent/60 text-sidebar-primary">
            <ShieldAlert className="h-3.5 w-3.5" />
          </div>
          <div className="leading-tight">
            <div className="font-serif text-[16px] tracking-tight text-sidebar-foreground">
              Escalation Risk Lab
            </div>
            <div className="text-[9px] uppercase tracking-[0.18em] text-sidebar-foreground/45">
              Strategic Analysis · v0.4
            </div>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-5">
          {(["analysis", "research"] as const).map((group, gi) => (
            <div key={group} className={cn(gi > 0 && "mt-6")}>
              <div className="px-2 pb-2 text-[9px] font-medium uppercase tracking-[0.2em] text-sidebar-foreground/40">
                {group}
              </div>
              <ul className="space-y-px">
                {nav
                  .filter((n) => n.group === group)
                  .map((n) => {
                    const active = n.to === "/" ? pathname === "/" : pathname.startsWith(n.to);
                    const Icon = n.icon;
                    const featured = "featured" in n && n.featured;
                    return (
                      <li key={n.to}>
                        <Link
                          to={n.to}
                          onClick={() => setOpen(false)}
                          className={cn(
                            "group relative flex items-center gap-2.5 rounded-sm px-2.5 py-2 text-[13px] transition-colors",
                            active
                              ? "bg-sidebar-accent text-sidebar-accent-foreground"
                              : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
                          )}
                        >
                          {active && (
                            <span className="absolute inset-y-1 left-0 w-px bg-sidebar-primary" />
                          )}
                          <Icon
                            className={cn(
                              "h-3.5 w-3.5",
                              active ? "text-sidebar-primary" : "text-sidebar-foreground/55",
                            )}
                          />
                          <span className="flex-1 tracking-tight">{n.label}</span>
                          {featured && (
                            <span className="flex items-center gap-1 rounded-sm border border-sidebar-primary/30 bg-sidebar-primary/10 px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-[0.12em] text-sidebar-primary">
                              <Sparkles className="h-2.5 w-2.5" />
                              Lab
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
              </ul>
            </div>
          ))}
        </nav>
        <div className="mx-3 mb-4 rounded-sm border border-sidebar-border/70 bg-sidebar-accent/30 p-3">
          <div className="text-[9px] uppercase tracking-[0.18em] text-sidebar-foreground/50">
            Dataset
          </div>
          <div className="numeric mt-1 text-[11px] text-sidebar-foreground/85">
            {sourceLabel} · {new Date().getFullYear()}
          </div>
          <div className="mt-1.5 text-[10px] leading-snug text-sidebar-foreground/45">
            {datasetHint}
          </div>
        </div>
      </aside>

      {open && (
        <button
          aria-label="Close menu"
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <div className="lg:pl-64">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-md md:px-10">
          <button
            className="rounded-md p-2 text-muted-foreground hover:bg-muted lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle navigation"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              <span className="relative inline-flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-risk-medium/50" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-risk-medium" />
              </span>
              {feedMonitorLabel(dataMode)}
            </div>
            <h1 className="truncate text-[13px] font-medium tracking-tight text-foreground/85">
              {title}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {actions}
            <button
              onClick={toggle}
              aria-label="Toggle theme"
              className="rounded-sm border border-border bg-card p-1.5 text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
            >
              {theme === "dark" ? (
                <Sun className="h-3.5 w-3.5" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-[1400px] px-4 py-8 md:px-10 md:py-10">
          {subtitle && (
            <p className="mb-8 max-w-3xl text-[14px] leading-relaxed text-muted-foreground">
              {subtitle}
            </p>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
