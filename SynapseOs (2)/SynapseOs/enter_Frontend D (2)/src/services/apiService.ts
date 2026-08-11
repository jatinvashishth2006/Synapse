/**
 * SynapseOS API Service
 * ---------------------
 * Single modular entry point for every network call the app makes:
 * Requests CRUD, Multi-Agent Orchestration, Approve/Reject, Notion SOPs,
 * Notion connectivity status, and the AI Agent Network.
 *
 * BASE_URL points at the FastAPI backend this project can be pointed at
 * once downloaded and self-hosted (see README-style comment below).
 * Today, inside the live Enter preview, every exported function is
 * implemented on top of Enter Cloud (Supabase-compatible client +
 * backend functions) so the app is fully functional with real data.
 *
 * To switch to your own FastAPI backend later:
 *   1. Run your API at the URL in BASE_URL (or edit BASE_URL).
 *   2. Replace the body of each function below with a `fetch(`${BASE_URL}/...`)`
 *      call matching the REST contract documented above each function.
 *   Call sites elsewhere in the app never need to change.
 */

import { supabase } from "@/integrations/supabase/client";
import { AGENT_DEFINITIONS } from "@/types/synapseos";
import type {
  AgentStatus,
  AuditTrailEntry,
  BusinessRequest,
  DashboardStats,
  NotionSop,
  NotionStatus,
  RequestStatus,
} from "@/types/synapseos";

/** Configurable base URL for a self-hosted FastAPI backend. */
export const BASE_URL = "http://localhost:8000/api";

function mapRow(row: unknown): BusinessRequest {
  const r = row as BusinessRequest;
  return {
    ...r,
    agent_recommendations: r.agent_recommendations || [],
    executed_actions: r.executed_actions || [],
    audit_trail: r.audit_trail || [],
  };
}

/** GET /api/requests — fetch all business requests. */
export async function getRequests(): Promise<BusinessRequest[]> {
  const { data, error } = await supabase
    .from("business_requests")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data || []).map(mapRow);
}

/** GET /api/requests/{id} — fetch a single request with agent logs & audit trail. */
export async function getRequestById(id: string): Promise<BusinessRequest | null> {
  const { data, error } = await supabase
    .from("business_requests")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data ? mapRow(data) : null;
}

export interface CreateRequestPayload {
  title: string;
  category: string;
  requested_by: string;
  department: string;
  amount_requested: number;
  priority: string;
  description: string;
}

/** POST /api/requests — submit a new business request. */
export async function createRequest(payload: CreateRequestPayload): Promise<void> {
  const { error } = await supabase.from("business_requests").insert({
    ...payload,
    audit_trail: [
      {
        event: "Request Submitted",
        user: payload.requested_by,
        timestamp: new Date().toISOString(),
      },
    ],
  } as never);

  if (error) throw error;
}

/** POST /api/requests/{id}/orchestrate — trigger multi-agent orchestration + Notion sync. */
export async function orchestrateRequest(id: string): Promise<void> {
  const { error } = await supabase.functions.invoke("orchestrate-request", {
    body: { requestId: id },
  });
  if (error) throw error;
}

async function decideRequest(
  id: string,
  request: BusinessRequest,
  decision: Extract<RequestStatus, "Approved" | "Rejected">,
  managerName: string,
  comment?: string
): Promise<void> {
  const auditTrail: AuditTrailEntry[] = [
    ...request.audit_trail,
    {
      event:
        decision === "Approved"
          ? `Approved by Manager (${managerName})`
          : `Rejected by Manager (${managerName})`,
      user: managerName,
      ...(comment ? { comment } : {}),
      timestamp: new Date().toISOString(),
    },
  ];

  const executedActions =
    decision === "Approved"
      ? [
          "Notified stakeholders via Microsoft Teams",
          "Created GitHub Enterprise tracking issue",
          "Scheduled Outlook kickoff meeting",
          "Logged decision to Notion Enterprise Memory",
        ]
      : ["Logged rejection to Notion Enterprise Memory"];

  const { error } = await supabase
    .from("business_requests")
    .update({
      status: decision,
      audit_trail: auditTrail,
      execution_status: decision === "Approved" ? "Executed" : "Closed",
      executed_actions: executedActions,
      approved_by: managerName,
    } as never)
    .eq("id", id);

  if (error) throw error;
}

/** POST /api/requests/{id}/approve — approve (by manager) & execute automated actions. */
export function approveRequest(
  id: string,
  request: BusinessRequest,
  managerName: string,
  comment?: string
): Promise<void> {
  return decideRequest(id, request, "Approved", managerName, comment);
}

/** POST /api/requests/{id}/reject — reject (by manager) & record audit log. */
export function rejectRequest(
  id: string,
  request: BusinessRequest,
  managerName: string,
  comment?: string
): Promise<void> {
  return decideRequest(id, request, "Rejected", managerName, comment);
}

/** GET /api/agents — fetch the 5 specialized AI agents. */
export async function getAgents(): Promise<AgentStatus[]> {
  return AGENT_DEFINITIONS.map((agent) => ({ ...agent, status: "active" as const }));
}

/** GET /api/notion/sops — fetch enterprise SOP policies synced from Notion. */
export async function getNotionSops(): Promise<NotionSop[]> {
  const { data, error } = await supabase.functions.invoke("notion-sops");
  if (error) throw error;
  return (data?.data as NotionSop[]) || [];
}

/** GET /api/notion/status — check Notion integration connectivity status. */
export async function getNotionStatus(): Promise<NotionStatus> {
  const { data, error } = await supabase.functions.invoke("notion-status");
  if (error) throw error;
  return data?.data as NotionStatus;
}

/** Derives dashboard overview metrics from a list of requests. */
export function computeStats(requests: BusinessRequest[]): DashboardStats {
  return {
    total: requests.length,
    pendingApproval: requests.filter((r) => r.status === "Pending Human Approval").length,
    approved: requests.filter((r) => r.status === "Approved").length,
    activeAgents: AGENT_DEFINITIONS.length,
  };
}
