import { BookOpen, ExternalLink, RefreshCw, Wifi, WifiOff } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useNotionKnowledgeBase } from "@/hooks/use-notion";

const NotionKnowledgeBase = () => {
  const { sops, status, isLoading, refetch } = useNotionKnowledgeBase();

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="gradient-text font-display text-3xl font-bold tracking-tight">
            Notion Knowledge Base
          </h1>
          <p className="text-sm text-muted-foreground">
            Enterprise SOP policies and governance rules synced live from Notion.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={refetch} disabled={isLoading}>
          <RefreshCw className={isLoading ? "animate-spin" : ""} />
          Refresh
        </Button>
      </div>

      <Card className="glass-panel border-border/60">
        <CardHeader>
          <CardTitle className="text-base">Notion Integration Status</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading && <Skeleton className="h-10 w-64" />}
          {!isLoading && status && (
            <div className="flex flex-wrap items-center gap-3">
              {status.connected ? (
                <Badge variant="success" className="gap-1.5 px-3 py-1">
                  <Wifi className="h-3.5 w-3.5" />
                  Connected
                </Badge>
              ) : (
                <Badge variant="destructive" className="gap-1.5 px-3 py-1">
                  <WifiOff className="h-3.5 w-3.5" />
                  Disconnected
                </Badge>
              )}
              <span className="text-sm text-muted-foreground">
                {status.connected
                  ? `Workspace: ${status.workspace_name}`
                  : status.reason || "Notion is not configured."}
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="glass-panel border-border/60">
        <CardHeader>
          <CardTitle className="text-base">Enterprise SOP Policies</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {isLoading && (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          )}

          {!isLoading && sops.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
              <BookOpen className="h-10 w-10 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">
                No SOP pages found under the connected Notion workspace yet.
              </p>
            </div>
          )}

          {!isLoading &&
            sops.map((sop) => (
              <a
                key={sop.id}
                href={sop.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-3 rounded-lg border border-border/60 bg-card/40 p-4 transition-smooth hover:-translate-y-0.5 hover:border-accent/50 hover:bg-accent/5 hover:shadow-glow-cyan"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{sop.title}</p>
                    <p className="text-xs text-muted-foreground">
                      Last edited {new Date(sop.last_edited_time).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" />
              </a>
            ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default NotionKnowledgeBase;
