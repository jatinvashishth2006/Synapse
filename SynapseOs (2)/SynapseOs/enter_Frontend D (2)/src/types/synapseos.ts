export type RequestStatus =
  | "Pending Orchestration"
  | "Pending Human Approval"
  | "Approved"
  | "Rejected";

export type Priority = "Low" | "Medium" | "High";

export type RequestCategory =
  | "Budget Approval"
  | "Hiring"
  | "Product Launch"
  | "New Feature"
  | "Vendor Contract"
  | "Policy Change";

export interface AgentRecommendation {
  agent_name: string;
  agent_role: string;
  recommendation: "Approved" | "Rejected" | "Needs Review";
  confidence_score: number;
  key_findings: string[];
  risk_level: "Low" | "Medium" | "High";
  reasoning_summary: string;
  timestamp: string;
}

export interface AuditTrailEntry {
  event: string;
  user?: string;
  comment?: string;
  agents_involved?: string[];
  consensus?: string;
  notion_url?: string;
  timestamp: string;
}

export interface BusinessRequest {
  id: string;
  request_code: string;
  title: string;
  category: string;
  requested_by: string;
  department: string;
  amount_requested: number;
  priority: Priority;
  description: string;
  status: RequestStatus;
  agent_recommendations: AgentRecommendation[];
  overall_consensus: string | null;
  synthesized_summary: string | null;
  notion_page_id: string | null;
  notion_page_url: string | null;
  execution_status: string | null;
  executed_actions: string[];
  audit_trail: AuditTrailEntry[];
  approved_by: string | null;
  created_at: string;
  updated_at: string;
}

export const AGENT_DEFINITIONS = [
  {
    name: "Strategy AI",
    role: "Market & Strategy Analysis",
    description: "Evaluates strategic alignment, market positioning, and competitive impact of every request.",
  },
  {
    name: "Finance AI",
    role: "Budget & Financial Analysis",
    description: "Analyzes budget impact, ROI, and financial risk before recommending approval.",
  },
  {
    name: "Engineering AI",
    role: "Technical Feasibility & Resources",
    description: "Assesses technical feasibility, resourcing needs, and implementation complexity.",
  },
  {
    name: "Risk & Compliance AI",
    role: "Risk Assessment & Compliance Audit",
    description: "Audits regulatory compliance, governance guardrails, and enterprise risk exposure.",
  },
  {
    name: "Customer Success AI",
    role: "Impact & Customer Value Analysis",
    description: "Projects customer impact, satisfaction, and value delivered by the decision.",
  },
] as const;

export interface AgentStatus {
  name: string;
  role: string;
  description: string;
  status: "active";
}

export interface NotionSop {
  id: string;
  title: string;
  url: string;
  last_edited_time: string;
}

export interface NotionStatus {
  connected: boolean;
  workspace_name: string | null;
  reason: string | null;
  checked_at: string;
}

export interface DashboardStats {
  total: number;
  pendingApproval: number;
  approved: number;
  activeAgents: number;
}

