import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Sparkles,
  Check,
  ExternalLink,
  History,
  Loader2,
  Rocket,
  UserCheck,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useBusinessRequest } from "@/hooks/use-business-requests";
import { StatusBadge, PriorityBadge } from "@/components/synapseos/StatusBadges";
import { AgentRecommendationCard } from "@/components/synapseos/AgentRecommendationCard";
import { RequestWorkflowStepper } from "@/components/synapseos/RequestWorkflowStepper";
import { AuditTimeline } from "@/components/synapseos/AuditTimeline";
import { ManagerApprovalDialog } from "@/components/synapseos/ManagerApprovalDialog";
import { approveRequest, orchestrateRequest, rejectRequest } from "@/services/apiService";
import { useToast } from "@/hooks/use-toast";

const RequestDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { request, isLoading, refetch } = useBusinessRequest(id);
  const { toast } = useToast();
  const [isOrchestrating, setIsOrchestrating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleOrchestrate = async () => {
    if (!id) return;
    setIsOrchestrating(true);
    try {
      await orchestrateRequest(id);
      toast({ title: "Orchestration complete", description: "Agent network analysis is ready." });
      refetch();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      toast({ title: "Orchestration failed", description: message, variant: "destructive" });
    }
    setIsOrchestrating(false);
  };

  const handleDecision = async (
    decision: "Approved" | "Rejected",
    managerName: string,
    comment?: string
  ) => {
    if (!id || !request) return;
    setIsUpdating(true);
    try {
      if (decision === "Approved") {
        await approveRequest(id, request, managerName, comment);
      } else {
        await rejectRequest(id, request, managerName, comment);
      }
      toast({ title: `Request ${decision.toLowerCase()} by ${managerName}` });
      refetch();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      toast({ title: "Failed to update request", description: message, variant: "destructive" });
    }
    setIsUpdating(false);
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 p-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!request) {
    return (
      <div className="mx-auto max-w-4xl p-6 text-center text-muted-foreground">
        Request not found.
      </div>
    );
  }

  const isOrchestrated = request.agent_recommendations.length > 0;
  const isDecided = request.status === "Approved" || request.status === "Rejected";
  const isApproved = request.status === "Approved";

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <Button variant="ghost" size="sm" onClick={() => navigate("/")} className="-ml-2">
        <ArrowLeft />
        Back to Dashboard
      </Button>

      <RequestWorkflowStepper isOrchestrated={isOrchestrated} isDecided={isDecided} isApproved={isApproved} />

      <Card className="glass-panel border-border/60">
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="text-xs font-mono text-muted-foreground">{request.request_code}</span>
              <CardTitle className="font-display text-xl">{request.title}</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                {request.category} · {request.department} · Requested by {request.requested_by}
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <StatusBadge status={request.status} />
              <PriorityBadge priority={request.priority} />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-foreground/90">{request.description}</p>
          <p className="text-sm font-medium text-foreground">
            Amount Requested: ${request.amount_requested.toLocaleString()}
          </p>
        </CardContent>
      </Card>

      {!isOrchestrated && (
        <Card className="glass-panel border-primary/30 bg-primary/5">
          <CardContent className="flex flex-col items-center gap-3 py-8 text-center">
            <Sparkles className="h-8 w-8 text-primary" />
            <p className="text-sm text-muted-foreground">
              Run multi-agent orchestration to get Strategy, Finance, Engineering, Risk & Customer Success AI analysis.
            </p>
            <Button onClick={handleOrchestrate} disabled={isOrchestrating} className="bg-gradient-primary shadow-glow hover:opacity-90">
              {isOrchestrating ? (
                <>
                  <Loader2 className="animate-spin" />
                  Orchestrating...
                </>
              ) : (
                <>
                  <Sparkles />
                  Run Orchestration
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {isOrchestrated && (
        <>
          <Card className="glass-panel border-border/60">
            <CardHeader>
              <CardTitle className="text-base">Consensus Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm font-semibold text-foreground">{request.overall_consensus}</p>
              <p className="text-sm text-muted-foreground">{request.synthesized_summary}</p>
              {request.notion_page_url && (
                <a
                  href={request.notion_page_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md bg-accent/10 px-3 py-1.5 text-sm font-medium text-accent transition-smooth hover:bg-accent/20"
                >
                  View Notion Enterprise Record
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </CardContent>
          </Card>

          <div className="space-y-3">
            <h2 className="font-display text-sm font-semibold text-foreground">Multi-Agent Debate</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {request.agent_recommendations.map((rec, i) => (
                <AgentRecommendationCard key={i} recommendation={rec} />
              ))}
            </div>
          </div>

          {!isDecided && (
            <Card className="glass-panel border-border/60">
              <CardHeader>
                <CardTitle className="text-base">Notion Human-in-the-Loop Governance</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3 sm:flex-row sm:justify-center">
                <ManagerApprovalDialog
                  decision="Approved"
                  disabled={isUpdating}
                  onConfirm={(managerName, comment) => handleDecision("Approved", managerName, comment)}
                />
                <ManagerApprovalDialog
                  decision="Rejected"
                  disabled={isUpdating}
                  onConfirm={(managerName, comment) => handleDecision("Rejected", managerName, comment)}
                />
              </CardContent>
            </Card>
          )}

          {isDecided && request.approved_by && (
            <Card className="glass-panel border-border/60">
              <CardContent className="flex items-center gap-3 py-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-primary text-primary-foreground shadow-glow">
                  <UserCheck className="h-4 w-4" />
                </div>
                <p className="text-sm text-foreground">
                  {request.status === "Approved" ? "Approved" : "Rejected"} by manager{" "}
                  <span className="font-semibold">{request.approved_by}</span>
                </p>
              </CardContent>
            </Card>
          )}
        </>
      )}

      <Card className="glass-panel border-border/60">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <History className="h-4 w-4" />
            Decision Memory Graph — Audit Trail
          </CardTitle>
        </CardHeader>
        <CardContent>
          <AuditTimeline entries={request.audit_trail} />
        </CardContent>
      </Card>

      {request.executed_actions?.length > 0 && (
        <Card className="glass-panel border-border/60">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Rocket className="h-4 w-4 text-accent" />
              Executed Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-1.5">
              {request.executed_actions.map((action, i) => (
                <li key={i} className="flex gap-2 text-sm text-muted-foreground">
                  <Check className="h-4 w-4 shrink-0 text-success" />
                  {action}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default RequestDetail;
