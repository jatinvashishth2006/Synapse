import asyncio
from typing import Dict, Any, List
from app.models.request import BusinessRequest, RequestStatus, AgentRecommendation
from app.agents.strategy_agent import strategy_agent
from app.agents.finance_agent import finance_agent
from app.agents.engineering_agent import engineering_agent
from app.agents.risk_agent import risk_agent
from app.agents.customer_agent import customer_agent
from app.services.notion_service import notion_service
from app.database.memory_db import db

class AgentOrchestrator:
    def __init__(self):
        self.agents = [
            strategy_agent,
            finance_agent,
            engineering_agent,
            risk_agent,
            customer_agent
        ]

    async def run_orchestration(self, req: BusinessRequest) -> BusinessRequest:
        """
        Orchestrates multi-agent analysis:
        1. Retrieves enterprise policies from Notion.
        2. Runs parallel evaluation across Strategy, Finance, Engineering, Risk, Customer Success AI.
        3. Synthesizes consensus recommendation.
        4. Pushes structured approval card into Notion.
        """
        # Step 1: Fetch Notion Enterprise Knowledge & SOPs
        sops = await notion_service.get_enterprise_sops()
        sops_dict = [sop.model_dump() for sop in sops]
        req_data = req.model_dump()

        # Step 2: Parallel Multi-Agent Evaluation
        tasks = [agent.evaluate(req_data, sops_dict) for agent in self.agents]
        recommendations: List[AgentRecommendation] = await asyncio.gather(*tasks)

        req.agent_recommendations = recommendations

        # Step 3: Consensus Calculation
        recs = [r.recommendation for r in recommendations]
        if all(r == "Approved" for r in recs):
            consensus = "Approved (Unanimous)"
        elif any(r == "Rejected" for r in recs):
            consensus = "Conditional / Requires Review"
        else:
            consensus = "Approved with Conditions"

        req.overall_consensus = consensus
        req.synthesized_summary = (
            f"SynapseOS Multi-Agent Analysis for '{req.title}' completed with consensus: {consensus}. "
            f"Strategy, Engineering, Risk, and Customer Success agents recommend proceeding with "
            f"governance guardrails logged in Notion Enterprise Memory."
        )
        req.status = "Pending Human Approval"

        # Step 4: Push to Notion Approval Database
        prio_str = req.priority.value if hasattr(req.priority, "value") else str(req.priority)
        notion_res = await notion_service.push_approval_request(
            request_id=req.request_code,
            title=req.title,
            department=req.department,
            priority=prio_str,
            consensus=consensus,
            summary=req.synthesized_summary,
            agent_recs=[r.model_dump() for r in recommendations]
        )

        req.notion_page_id = notion_res.notion_page_id
        req.notion_page_url = notion_res.notion_page_url

        # Log audit trail event
        req.audit_trail.append({
            "event": "Multi-Agent Orchestration Completed",
            "agents_involved": [a.name for a in self.agents],
            "consensus": consensus,
            "notion_url": notion_res.notion_page_url,
            "timestamp": req.created_at
        })

        db.save_request(req)
        return req

orchestrator = AgentOrchestrator()
