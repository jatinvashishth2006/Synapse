import { ChevronDown, ChevronRight, Gauge } from "lucide-react";
import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { RecommendationBadge, RiskBadge } from "@/components/synapseos/StatusBadges";
import type { AgentRecommendation } from "@/types/synapseos";

export function AgentRecommendationCard({ recommendation }: { recommendation: AgentRecommendation }) {
  const [expanded, setExpanded] = useState(true);
  const confidencePct = Math.round(recommendation.confidence_score * 100);

  return (
    <Card className="glass-panel border-border/60 transition-smooth hover:shadow-elegant">
      <CardHeader
        className="cursor-pointer select-none pb-3"
        onClick={() => setExpanded((e) => !e)}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-display font-semibold text-foreground">{recommendation.agent_name}</p>
            <p className="text-xs text-muted-foreground">{recommendation.agent_role}</p>
          </div>
          <button className="text-muted-foreground">
            {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <RecommendationBadge recommendation={recommendation.recommendation} />
          <RiskBadge risk={recommendation.risk_level} />
        </div>
        <div className="flex items-center gap-2 pt-1">
          <Gauge className="h-3.5 w-3.5 shrink-0 text-accent" />
          <Progress value={confidencePct} className="h-1.5" />
          <span className="shrink-0 text-xs font-medium text-muted-foreground">{confidencePct}%</span>
        </div>
      </CardHeader>
      {expanded && (
        <CardContent className="space-y-3 pt-0">
          <p className="text-sm text-foreground/90">{recommendation.reasoning_summary}</p>
          {recommendation.key_findings?.length > 0 && (
            <ul className="space-y-1.5">
              {recommendation.key_findings.map((finding, i) => (
                <li key={i} className="flex gap-2 text-sm text-muted-foreground">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                  {finding}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      )}
    </Card>
  );
}
