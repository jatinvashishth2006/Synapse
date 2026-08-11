import { useEffect, useState } from "react";
import { Bot } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getAgents } from "@/services/apiService";
import type { AgentStatus } from "@/types/synapseos";

const AgentNetwork = () => {
  const [agents, setAgents] = useState<AgentStatus[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getAgents()
      .then(setAgents)
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <div>
        <h1 className="gradient-text font-display text-3xl font-bold tracking-tight">
          Agent Network
        </h1>
        <p className="text-sm text-muted-foreground">
          The specialized AI agents that collaborate on every business request.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading &&
          [1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-40 w-full rounded-lg" />)}

        {!isLoading &&
          agents.map((agent) => (
            <Card
              key={agent.name}
              className="glass-panel border-border/60 transition-smooth hover:-translate-y-0.5 hover:shadow-glow"
            >
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-primary text-primary-foreground shadow-glow">
                    <Bot className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <CardTitle className="text-base">{agent.name}</CardTitle>
                    <p className="truncate text-xs text-muted-foreground">{agent.role}</p>
                  </div>
                  <span className="flex items-center gap-1.5 shrink-0">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="absolute inline-flex h-full w-full animate-pulse-glow rounded-full bg-success" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-success" />
                    </span>
                    <span className="text-xs font-medium text-success">Active</span>
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{agent.description}</p>
              </CardContent>
            </Card>
          ))}
      </div>
    </div>
  );
};

export default AgentNetwork;
