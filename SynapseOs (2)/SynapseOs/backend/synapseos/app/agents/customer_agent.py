from typing import Dict, Any, List
from app.services.llm_service import llm_service
from app.models.request import AgentRecommendation

class CustomerAgent:
    def __init__(self):
        self.name = "Customer Success AI"
        self.role = "Impact & Customer Value Analysis"

    async def evaluate(self, request_data: Dict[str, Any], sops: List[Dict[str, Any]]) -> AgentRecommendation:
        res = llm_service.generate_agent_reasoning(self.role, self.name, request_data, sops)
        return AgentRecommendation(
            agent_name=self.name,
            agent_role=self.role,
            recommendation=res["recommendation"],
            confidence_score=res["confidence_score"],
            key_findings=res["key_findings"],
            risk_level=res["risk_level"],
            reasoning_summary=res["reasoning_summary"]
        )

customer_agent = CustomerAgent()
