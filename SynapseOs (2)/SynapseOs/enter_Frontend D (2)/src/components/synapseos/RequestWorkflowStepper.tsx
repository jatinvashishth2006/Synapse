import { Sparkles, Users, ShieldCheck, Rocket } from "lucide-react";
import { cn } from "@/lib/utils";

interface RequestWorkflowStepperProps {
  isOrchestrated: boolean;
  isDecided: boolean;
  isApproved: boolean;
}

const STEPS = [
  { key: "overview", label: "Overview", icon: Sparkles },
  { key: "debate", label: "Multi-Agent Debate", icon: Users },
  { key: "approval", label: "Notion Approval", icon: ShieldCheck },
  { key: "execution", label: "Action Execution", icon: Rocket },
] as const;

export function RequestWorkflowStepper({ isOrchestrated, isDecided, isApproved }: RequestWorkflowStepperProps) {
  const activeIndex = isDecided ? (isApproved ? 3 : 2) : isOrchestrated ? 2 : 0;

  return (
    <div className="glass-panel flex flex-wrap items-center gap-2 rounded-lg border-border/60 p-3">
      {STEPS.map((step, i) => {
        const isActive = i === activeIndex;
        const isComplete = i < activeIndex || (isDecided && i <= activeIndex);
        return (
          <div key={step.key} className="flex items-center gap-2">
            <div
              className={cn(
                "flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-smooth",
                isActive && "bg-gradient-primary text-primary-foreground shadow-glow",
                !isActive && isComplete && "bg-success/15 text-success",
                !isActive && !isComplete && "bg-muted text-muted-foreground"
              )}
            >
              <step.icon className="h-3.5 w-3.5" />
              {step.label}
            </div>
            {i < STEPS.length - 1 && <div className="h-px w-6 bg-border sm:w-10" />}
          </div>
        );
      })}
    </div>
  );
}
