import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const AGENTS = [
  { name: "Strategy AI", role: "Market & Strategy Analysis" },
  { name: "Finance AI", role: "Budget & Financial Analysis" },
  { name: "Engineering AI", role: "Technical Feasibility & Resources" },
  { name: "Risk & Compliance AI", role: "Risk Assessment & Compliance Audit" },
  { name: "Customer Success AI", role: "Impact & Customer Value Analysis" },
];

interface RawAgent {
  agent_name?: string;
  agent_role?: string;
  recommendation?: string;
  confidence_score?: number;
  key_findings?: string[];
  risk_level?: string;
  reasoning_summary?: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const AI_API_TOKEN = Deno.env.get("AI_API_TOKEN_268080048193");
    if (!AI_API_TOKEN) throw new Error("AI_API_TOKEN is not configured");

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const { requestId } = await req.json();
    if (!requestId) throw new Error("requestId is required");

    const { data: reqRow, error: fetchErr } = await supabase
      .from("business_requests")
      .select("*")
      .eq("id", requestId)
      .maybeSingle();

    if (fetchErr) throw fetchErr;
    if (!reqRow) throw new Error("Request not found");

    const prompt = `You are a multi-agent enterprise decision intelligence system called SynapseOS. Analyze the following business request from the perspective of 5 specialized AI agents: Strategy AI, Finance AI, Engineering AI, Risk & Compliance AI, and Customer Success AI.

Business Request:
- Title: ${reqRow.title}
- Category: ${reqRow.category}
- Requested By: ${reqRow.requested_by}
- Department: ${reqRow.department}
- Amount Requested: ${reqRow.amount_requested}
- Priority: ${reqRow.priority}
- Description: ${reqRow.description}

For EACH of the 5 agents, produce a realistic, specific analysis grounded in the request details (not generic filler). Respond with ONLY a valid JSON object (no markdown, no code fences) in this exact shape:

{
  "agents": [
    {
      "agent_name": "Strategy AI",
      "agent_role": "Market & Strategy Analysis",
      "recommendation": "Approved" | "Rejected" | "Needs Review",
      "confidence_score": 0.0-1.0,
      "key_findings": ["finding 1", "finding 2", "finding 3"],
      "risk_level": "Low" | "Medium" | "High",
      "reasoning_summary": "one or two sentence reasoning"
    }
    // ... one object per agent, same shape, in the order listed above
  ],
  "overall_consensus": "short consensus label e.g. 'Approved (Unanimous)' or 'Mixed \u2014 Manager Review Required'",
  "synthesized_summary": "2-3 sentence executive summary synthesizing all agent findings for this specific request"
}`;

    const aiResponse = await fetch("https://api.enter.pro/code/api/v1/ai/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${AI_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "z-ai/glm-5.2",
        messages: [
          { role: "system", content: "You are a precise JSON-generating enterprise decision analysis engine. Always respond with valid JSON only, no markdown formatting." },
          { role: "user", content: prompt },
        ],
        stream: false,
        temperature: 0.7,
      }),
    });

    if (!aiResponse.ok) {
      const errText = await aiResponse.text();
      console.error("AI gateway error", aiResponse.status, errText);
      let message = "AI service error";
      try {
        const parsedErr = JSON.parse(errText);
        message = parsedErr.error?.message || message;
      } catch { /* ignore */ }
      throw new Error(message);
    }

    const aiJson = await aiResponse.json();
    const rawContent: string = aiJson.choices?.[0]?.message?.content || "";

    let parsed;
    try {
      const cleaned = rawContent.trim().replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "");
      parsed = JSON.parse(cleaned);
    } catch {
      console.error("Failed to parse AI response as JSON", rawContent);
      throw new Error("AI returned an unparsable response. Please try orchestrating again.");
    }

    const now = new Date().toISOString();

    const agentRecommendations = ((parsed.agents || []) as RawAgent[]).map((a, i) => ({
      agent_name: a.agent_name || AGENTS[i]?.name,
      agent_role: a.agent_role || AGENTS[i]?.role,
      recommendation: a.recommendation || "Needs Review",
      confidence_score: typeof a.confidence_score === "number" ? a.confidence_score : 0.5,
      key_findings: Array.isArray(a.key_findings) ? a.key_findings : [],
      risk_level: a.risk_level || "Medium",
      reasoning_summary: a.reasoning_summary || "",
      timestamp: now,
    }));

    let notionPageId: string | null = null;
    let notionPageUrl: string | null = null;

    const NOTION_API_KEY = Deno.env.get("NOTION_API_KEY");
    const NOTION_PARENT_PAGE_ID = Deno.env.get("NOTION_PARENT_PAGE_ID");

    if (NOTION_API_KEY && NOTION_PARENT_PAGE_ID) {
      try {
        const riskEmoji = (level: string) => (level === "High" ? "🔴" : level === "Low" ? "🟢" : "🟡");

        const agentBlocks = agentRecommendations.flatMap((a) => [
          {
            object: "block",
            type: "heading_3",
            heading_3: { rich_text: [{ type: "text", text: { content: `${a.agent_name} — ${a.recommendation}` } }] },
          },
          {
            object: "block",
            type: "paragraph",
            paragraph: {
              rich_text: [
                {
                  type: "text",
                  text: {
                    content: `Role: ${a.agent_role} | Confidence: ${Math.round((a.confidence_score || 0) * 100)}% | Risk: ${riskEmoji(a.risk_level)} ${a.risk_level}`,
                  },
                },
              ],
            },
          },
          {
            object: "block",
            type: "paragraph",
            paragraph: { rich_text: [{ type: "text", text: { content: a.reasoning_summary || "" } }] },
          },
          ...(a.key_findings || []).map((f: string) => ({
            object: "block",
            type: "bulleted_list_item",
            bulleted_list_item: { rich_text: [{ type: "text", text: { content: f } }] },
          })),
        ]);

        const notionRes = await fetch("https://api.notion.com/v1/pages", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${NOTION_API_KEY}`,
            "Content-Type": "application/json",
            "Notion-Version": "2022-06-28",
          },
          body: JSON.stringify({
            parent: { page_id: NOTION_PARENT_PAGE_ID },
            properties: {
              title: { title: [{ text: { content: `[${reqRow.request_code}] ${reqRow.title}` } }] },
            },
            children: [
              {
                object: "block",
                type: "callout",
                callout: {
                  rich_text: [{ type: "text", text: { content: `Consensus: ${parsed.overall_consensus || "Needs Review"}` } }],
                  icon: { emoji: "🧭" },
                },
              },
              {
                object: "block",
                type: "paragraph",
                paragraph: { rich_text: [{ type: "text", text: { content: parsed.synthesized_summary || "" } }] },
              },
              {
                object: "block",
                type: "divider",
                divider: {},
              },
              {
                object: "block",
                type: "paragraph",
                paragraph: {
                  rich_text: [
                    {
                      type: "text",
                      text: {
                        content: `Department: ${reqRow.department} | Requested by: ${reqRow.requested_by} | Amount: ${reqRow.amount_requested} | Priority: ${reqRow.priority}`,
                      },
                    },
                  ],
                },
              },
              { object: "block", type: "divider", divider: {} },
              ...agentBlocks,
            ],
          }),
        });

        if (notionRes.ok) {
          const notionJson = await notionRes.json();
          notionPageId = notionJson.id;
          notionPageUrl = notionJson.url;
        } else {
          const notionErr = await notionRes.text();
          console.error("Notion API error", notionRes.status, notionErr);
        }
      } catch (notionError) {
        console.error("Failed to create Notion page", notionError);
      }
    } else {
      console.warn("Notion credentials not configured, skipping Notion page creation");
    }

    const auditTrail = Array.isArray(reqRow.audit_trail) ? reqRow.audit_trail : [];
    auditTrail.push({
      event: "Multi-Agent Orchestration Completed",
      agents_involved: AGENTS.map((a) => a.name),
      consensus: parsed.overall_consensus || "Needs Review",
      notion_url: notionPageUrl,
      timestamp: now,
    });

    const { data: updated, error: updateErr } = await supabase
      .from("business_requests")
      .update({
        agent_recommendations: agentRecommendations,
        overall_consensus: parsed.overall_consensus || "Needs Review",
        synthesized_summary: parsed.synthesized_summary || "",
        notion_page_id: notionPageId,
        notion_page_url: notionPageUrl,
        audit_trail: auditTrail,
        status: "Pending Human Approval",
      })
      .eq("id", requestId)
      .select()
      .maybeSingle();

    if (updateErr) throw updateErr;

    return new Response(JSON.stringify({ data: updated }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("orchestrate-request error", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: { message } }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
