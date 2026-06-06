import { Link, useRouterState } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  Search,
  SlidersHorizontal,
  BookOpen,
  FlaskConical,
  Menu,
  X,
  Moon,
  Sun,
  ShieldAlert,
} from "lucide-react";
import { useTheme } from "./theme-provider";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/incidents", label: "Incident Explorer", icon: Search },
  { to: "/simulator", label: "Scenario Simulator", icon: SlidersHorizontal },
  { to: "/case-studies", label: "Case Studies", icon: BookOpen },
  { to: "/methods", label: "Methods", icon: FlaskConical },
] as const;

export function AppShell({
  title,
  subtitle,
  children,
  actions,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  actions?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { theme, toggle } = useTheme();

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-transform lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center gap-2 border-b border-sidebar-border px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-sidebar-primary/15 text-sidebar-primary">
            <ShieldAlert className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <div className="text-[13px] font-semibold tracking-tight">Escalation Risk Lab</div>
            <div className="text-[10px] uppercase tracking-[0.14em] text-sidebar-foreground/55">
              Strategic Analysis
            </div>
          </div>
        </div>
        <nav className="px-3 py-4">
          <div className="px-2 pb-2 text-[10px] font-medium uppercase tracking-[0.14em] text-sidebar-foreground/45">
            Workspace
          </div>
          <ul className="space-y-0.5">
            {nav.map((n) => {
              const active =
                n.to === "/" ? pathname === "/" : pathname.startsWith(n.to);
              const Icon = n.icon;
              return (
                <li key={n.to}>
                  <Link
                    to={n.to}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors",
                      active
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="absolute inset-x-3 bottom-4 rounded-md border border-sidebar-border/60 bg-sidebar-accent/40 p-3">
          <div className="text-[10px] uppercase tracking-[0.14em] text-sidebar-foreground/55">
            Dataset
          </div>
          <div className="mt-1 text-xs text-sidebar-foreground/90">
            ERL Mock Corpus v0.4 · {new Date().getFullYear()}
          </div>
          <div className="mt-2 text-[10px] text-sidebar-foreground/55">
            Synthetic data for research demonstration.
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
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur md:px-8">
          <button
            className="rounded-md p-2 text-muted-foreground hover:bg-muted lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle navigation"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-risk-medium" />
              Live monitor · synthetic feed
            </div>
            <h1 className="truncate text-base font-semibold tracking-tight text-foreground md:text-lg">
              {title}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {actions}
            <button
              onClick={toggle}
              aria-label="Toggle theme"
              className="rounded-md border border-border bg-card p-2 text-muted-foreground transition-colors hover:text-foreground"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        <main className="px-4 py-6 md:px-8 md:py-8">
          {subtitle && (
            <p className="mb-6 max-w-3xl text-sm leading-relaxed text-muted-foreground">
              {subtitle}
            </p>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}