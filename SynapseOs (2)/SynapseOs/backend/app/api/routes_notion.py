from fastapi import APIRouter
from typing import List
from app.models.notion import NotionSOPItem
from app.services.notion_service import notion_service

router = APIRouter(prefix="/notion", tags=["Notion Knowledge Base"])

@router.get("/sops", response_model=List[NotionSOPItem])
async def list_notion_sops():
    """
    Fetches Enterprise Policies & SOPs synced from Notion.
    """
    return await notion_service.get_enterprise_sops()

@router.get("/status")
async def notion_connection_status():
    """
    Checks Notion Integration status & configured databases.
    """
    has_key = bool(notion_service.api_key)
    return {
        "status": "Connected to Live Notion Workspace" if has_key else "Operating on SynapseOS Notion Enterprise Brain Sandbox",
        "api_key_configured": has_key,
        "features_enabled": [
            "Enterprise Policy Sync",
            "Human-in-the-Loop Notion Approval Cards",
            "Enterprise Decision Memory Graph (EDMG)"
        ]
    }
