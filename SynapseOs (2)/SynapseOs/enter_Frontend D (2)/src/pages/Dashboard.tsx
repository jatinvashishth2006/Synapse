import { useNavigate } from "react-router-dom";
import { Network, TrendingUp, Clock, CheckCircle2, Bot, PieChart as PieChartIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useBusinessRequests } from "@/hooks/use-business-requests";
import { computeStats } from "@/services/apiService";
import { StatusBadge, PriorityBadge } from "@/components/synapseos/StatusBadges";
import { DashboardHero } from "@/components/synapseos/DashboardHero";
import { StatusDistributionChart } from "@/components/synapseos/StatusDistributionChart";
import { getCategoryIcon } from "@/lib/category-icons";

const METRIC_CARDS = [
  { key: "total" as const, label: "Total Requests", icon: Network, chip: "bg-primary/15 text-primary" },
  { key: "pendingApproval" as const, label: "Pending Approval", icon: Clock, chip: "bg-warning/15 text-warning" },
  { key: "approved" as const, label: "Approved", icon: CheckCircle2, chip: "bg-success/15 text-success" },
  { key: "activeAgents" as const, label: "Active AI Agents", icon: Bot, chip: "bg-accent/15 text-accent" },
];

const Dashboard = () => {
  const { requests, isLoading } = useBusinessRequests();
  const navigate = useNavigate();
  const stats = computeStats(requests);

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <DashboardHero />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="grid grid-cols-2 gap-4 lg:col-span-2">
          {METRIC_CARDS.map((metric) => (
            <Card
              key={metric.key}
              className="glass-panel border-border/60 transition-smooth hover:-translate-y-0.5 hover:shadow-elegant"
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{metric.label}</CardTitle>
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${metric.chip}`}>
                  <metric.icon className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="font-display text-3xl font-bold text-foreground">{stats[metric.key]}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="glass-panel border-border/60">
          <CardHeader className="flex flex-row items-center gap-2 space-y-0 pb-2">
            <PieChartIcon className="h-4 w-4 text-accent" />
            <CardTitle className="text-sm font-medium text-muted-foreground">Status Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <StatusDistributionChart requests={requests} />
          </CardContent>
        </Card>
      </div>

      <Card className="glass-panel border-border/60">
        <CardHeader>
          <CardTitle className="text-base">All Requests</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-28 w-full" />
              ))}
            </div>
          )}

          {!isLoading && requests.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
              <TrendingUp className="h-10 w-10 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">
                No business requests yet. Submit one to see the AI agent network in action.
              </p>
            </div>
          )}

          {!isLoading && requests.length > 0 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {requests.map((req) => {
                const CategoryIcon = getCategoryIcon(req.category);
                return (
                  <button
                    key={req.id}
                    onClick={() => navigate(`/requests/${req.id}`)}
                    className="group flex flex-col gap-3 rounded-xl border border-border/60 bg-card/40 p-4 text-left transition-smooth hover:-translate-y-0.5 hover:border-primary/50 hover:bg-primary/5 hover:shadow-glow"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-primary text-primary-foreground">
                          <CategoryIcon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-xs font-mono text-muted-foreground">{req.request_code}</span>
                          <p className="truncate font-medium text-foreground transition-smooth group-hover:text-primary">
                            {req.title}
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={req.status} className="shrink-0" />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                        {req.category} · {req.department} · {req.requested_by}
                      </p>
                      <PriorityBadge priority={req.priority} className="shrink-0" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
