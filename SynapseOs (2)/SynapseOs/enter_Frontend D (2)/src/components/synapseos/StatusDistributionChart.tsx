import { Cell, Pie, PieChart } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import type { BusinessRequest } from "@/types/synapseos";

const chartConfig: ChartConfig = {
  pendingOrchestration: { label: "Pending Orchestration", color: "hsl(var(--muted-foreground))" },
  pendingApproval: { label: "Pending Approval", color: "hsl(var(--warning))" },
  approved: { label: "Approved", color: "hsl(var(--success))" },
  rejected: { label: "Rejected", color: "hsl(var(--destructive))" },
};

export function StatusDistributionChart({ requests }: { requests: BusinessRequest[] }) {
  const data = [
    {
      key: "pendingOrchestration",
      name: "Pending Orchestration",
      value: requests.filter((r) => r.status === "Pending Orchestration").length,
      fill: "hsl(var(--muted-foreground))",
    },
    {
      key: "pendingApproval",
      name: "Pending Approval",
      value: requests.filter((r) => r.status === "Pending Human Approval").length,
      fill: "hsl(var(--warning))",
    },
    {
      key: "approved",
      name: "Approved",
      value: requests.filter((r) => r.status === "Approved").length,
      fill: "hsl(var(--success))",
    },
    {
      key: "rejected",
      name: "Rejected",
      value: requests.filter((r) => r.status === "Rejected").length,
      fill: "hsl(var(--destructive))",
    },
  ].filter((d) => d.value > 0);

  if (data.length === 0) {
    return (
      <div className="flex h-full min-h-[180px] items-center justify-center text-sm text-muted-foreground">
        No data yet
      </div>
    );
  }

  return (
    <ChartContainer config={chartConfig} className="mx-auto aspect-square max-h-[200px]">
      <PieChart>
        <ChartTooltip content={<ChartTooltipContent hideLabel />} />
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} strokeWidth={4}>
          {data.map((entry) => (
            <Cell key={entry.key} fill={entry.fill} stroke="hsl(var(--card))" />
          ))}
        </Pie>
      </PieChart>
    </ChartContainer>
  );
}
