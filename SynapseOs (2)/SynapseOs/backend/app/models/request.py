from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from enum import Enum
from datetime import datetime

class RequestCategory(str, Enum):
    BUDGET_APPROVAL = "Budget Approval"
    PRODUCT_LAUNCH = "Product Launch"
    HIRING = "Hiring Request"
    NEW_FEATURE = "New Feature Request"
    COMPLIANCE_AUDIT = "Compliance Audit"

class RequestPriority(str, Enum):
    LOW = "Low"
    MEDIUM = "Medium"
    HIGH = "High"
    URGENT = "Urgent"

class RequestStatus(str, Enum):
    SUBMITTED = "Submitted"
    IN_PROGRESS = "In Progress"
    PENDING_APPROVAL = "Pending Human Approval"
    APPROVED = "Approved"
    REJECTED = "Rejected"
    EXECUTED = "Executed"

class AgentRecommendation(BaseModel):
    agent_name: str
    agent_role: str
    recommendation: str # e.g. "Recommend", "Approve with conditions", "Reject"
    confidence_score: float # 0.0 to 1.0
    key_findings: List[str]
    risk_level: str # "Low", "Medium", "High"
    reasoning_summary: str
    timestamp: str = Field(default_factory=lambda: datetime.now().isoformat())

class BusinessRequestCreate(BaseModel):
    title: str
    category: RequestCategory
    requested_by: str
    department: str
    amount_requested: Optional[float] = 0.0
    priority: RequestPriority = RequestPriority.MEDIUM
    description: str
    supporting_docs_url: Optional[str] = None

class BusinessRequest(BaseModel):
    id: str
    request_code: str
    title: str
    category: RequestCategory
    requested_by: str
    department: str
    amount_requested: Optional[float] = 0.0
    priority: RequestPriority
    description: str
    status: RequestStatus = RequestStatus.SUBMITTED
    created_at: str = Field(default_factory=lambda: datetime.now().isoformat())
    
    # Agent Collaboration Data
    agent_recommendations: List[AgentRecommendation] = []
    overall_consensus: Optional[str] = None
    synthesized_summary: Optional[str] = None
    
    # Notion & Execution Metadata
    notion_page_id: Optional[str] = None
    notion_page_url: Optional[str] = None
    execution_status: Optional[str] = None
    executed_actions: List[Dict[str, Any]] = []
    audit_trail: List[Dict[str, Any]] = []
