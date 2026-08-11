import { Badge } from "@/components/ui/badge";
import type { Priority, RequestStatus } from "@/types/synapseos";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<RequestStatus, string> = {
  "Pending Orchestration": "bg-muted text-muted-foreground border-transparent",
  "Pending Human Approval": "bg-warning/15 text-warning border-warning/30",
  Approved: "bg-success/15 text-success border-success/30",
  Rejected: "bg-destructive/15 text-destructive border-destructive/30",
};

export function StatusBadge({ status, className }: { status: RequestStatus; className?: string }) {
  return (
    <Badge className={cn(STATUS_STYLES[status] || "", className)} variant="outline">
      {status}
    </Badge>
  );
}

const PRIORITY_STYLES: Record<Priority, string> = {
  Low: "bg-info/15 text-info border-info/30",
  Medium: "bg-warning/15 text-warning border-warning/30",
  High: "bg-destructive/15 text-destructive border-destructive/30",
};

export function PriorityBadge({ priority, className }: { priority: Priority; className?: string }) {
  return (
    <Badge className={cn(PRIORITY_STYLES[priority] || "", className)} variant="outline">
      {priority}
    </Badge>
  );
}

const RECOMMENDATION_STYLES: Record<string, string> = {
  Approved: "bg-success/15 text-success border-success/30",
  Rejected: "bg-destructive/15 text-destructive border-destructive/30",
  "Needs Review": "bg-warning/15 text-warning border-warning/30",
};

export function RecommendationBadge({ recommendation, className }: { recommendation: string; className?: string }) {
  return (
    <Badge className={cn(RECOMMENDATION_STYLES[recommendation] || "", className)} variant="outline">
      {recommendation}
    </Badge>
  );
}

const RISK_STYLES: Record<string, string> = {
  Low: "bg-success/15 text-success border-success/30",
  Medium: "bg-warning/15 text-warning border-warning/30",
  High: "bg-destructive/15 text-destructive border-destructive/30",
};

export function RiskBadge({ risk, className }: { risk: string; className?: string }) {
  return (
    <Badge className={cn(RISK_STYLES[risk] || "", className)} variant="outline">
      {risk} Risk
    </Badge>
  );
}
