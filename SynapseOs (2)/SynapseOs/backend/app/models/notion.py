from pydantic import BaseModel
from typing import List, Optional, Dict, Any

class NotionSOPItem(BaseModel):
    id: str
    title: str
    category: str
    rules: List[str]
    max_budget_limit: Optional[float] = None
    approval_levels_required: List[str] = []
    last_updated: str

class NotionApprovalItem(BaseModel):
    request_id: str
    title: str
    department: str
    status: str
    priority: str
    consensus: str
    notion_url: Optional[str] = None

class NotionSyncResult(BaseModel):
    success: bool
    message: str
    notion_page_id: Optional[str] = None
    notion_page_url: Optional[str] = None
