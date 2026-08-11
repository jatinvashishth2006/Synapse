import { Sparkles } from "lucide-react";
import { NewRequestDialog } from "@/components/synapseos/NewRequestDialog";

export function DashboardHero() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-gradient-primary p-8 shadow-glow">
      <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-primary-foreground/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-accent/30 blur-3xl" />

      <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-medium text-primary-foreground backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" />
            AI-Native Decision Intelligence
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-primary-foreground sm:text-4xl">
            Welcome back to SynapseOS
          </h1>
          <p className="mt-2 text-sm text-primary-foreground/80">
            Every business request is analyzed by your 5-agent AI network, synced to Notion, and routed for human approval — in seconds.
          </p>
        </div>
        <div className="shrink-0">
          <NewRequestDialog triggerClassName="bg-primary-foreground/15 text-primary-foreground shadow-none backdrop-blur-sm hover:bg-primary-foreground/25" />
        </div>
      </div>
    </div>
  );
}
