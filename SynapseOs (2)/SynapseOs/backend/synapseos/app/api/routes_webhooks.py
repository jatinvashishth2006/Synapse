from fastapi import APIRouter, Request, HTTPException
from app.database.memory_db import db
from app.services.execution_service import execution_service
from app.models.request import RequestStatus

router = APIRouter(prefix="/webhooks", tags=["Webhooks & Integrations"])

@router.post("/notion-approval")
async def notion_approval_webhook(payload: dict):
    """
    Webhook handler for Notion page updates / approvals.
    Receives notification when a human manager approves or rejects a request inside Notion.
    """
    request_code = payload.get("request_code")
    action = payload.get("action", "APPROVE").upper()
    decision_by = payload.get("user", "Notion Human Governance Manager")
    
    if not request_code:
        raise HTTPException(status_code=400, detail="Missing request_code")
        
    req = None
    for r in db.list_requests():
        if r.request_code == request_code:
            req = r
            break
            
    if not req:
        raise HTTPException(status_code=404, detail=f"Request {request_code} not found")
        
    if action == "APPROVE":
        req.status = RequestStatus.APPROVED
        executed_actions = await execution_service.execute_approved_actions(
            req.request_code, req.title, req.category.value, req.department
        )
        req.executed_actions = executed_actions
        req.execution_status = "Executed via Notion Webhook Trigger"
        req.audit_trail.append({
            "event": "Notion Webhook Approval Received",
            "user": decision_by,
            "timestamp": req.created_at
        })
    else:
        req.status = RequestStatus.REJECTED
        req.execution_status = "Rejected via Notion Webhook"
        req.audit_trail.append({
            "event": "Notion Webhook Rejection Received",
            "user": decision_by,
            "timestamp": req.created_at
        })
        
    db.save_request(req)
    return {"status": "success", "request_id": req.id, "new_status": req.status}
