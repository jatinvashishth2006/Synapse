from fastapi import APIRouter, HTTPException, BackgroundTasks
from typing import List
import uuid
from datetime import datetime
from app.models.request import BusinessRequest, BusinessRequestCreate, RequestStatus
from app.database.memory_db import db
from app.agents.orchestrator import orchestrator
from app.services.execution_service import execution_service
from app.services.notion_service import notion_service

router = APIRouter(prefix="/requests", tags=["Business Requests"])

@router.post("", response_model=BusinessRequest)
async def create_request(payload: BusinessRequestCreate, background_tasks: BackgroundTasks):
    req_id = f"req-{uuid.uuid4().hex[:8]}"
    count = len(db.list_requests()) + 1
    code = f"REQ-2026-{count:03d}"
    
    req = BusinessRequest(
        id=req_id,
        request_code=code,
        title=payload.title,
        category=payload.category,
        requested_by=payload.requested_by,
        department=payload.department,
        amount_requested=payload.amount_requested,
        priority=payload.priority,
        description=payload.description,
        status=RequestStatus.SUBMITTED,
        created_at=datetime.now().isoformat(),
        audit_trail=[{
            "event": "Request Submitted",
            "user": payload.requested_by,
            "timestamp": datetime.now().isoformat()
        }]
    )
    
    db.save_request(req)
    
    # Trigger multi-agent orchestration automatically in background
    background_tasks.add_task(orchestrator.run_orchestration, req)
    
    return req

@router.get("", response_model=List[BusinessRequest])
async def list_requests():
    return db.list_requests()

@router.get("/{request_id}", response_model=BusinessRequest)
async def get_request(request_id: str):
    req = db.get_request(request_id)
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    return req

@router.post("/{request_id}/orchestrate", response_model=BusinessRequest)
async def trigger_orchestration(request_id: str):
    req = db.get_request(request_id)
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    
    updated_req = await orchestrator.run_orchestration(req)
    return updated_req

@router.post("/{request_id}/approve", response_model=BusinessRequest)
async def approve_request(request_id: str, decision_by: str = "Manager"):
    req = db.get_request(request_id)
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    
    req.status = RequestStatus.APPROVED
    
    cat_str = req.category.value if hasattr(req.category, "value") else str(req.category)
    executed_actions = await execution_service.execute_approved_actions(
        req.request_code, req.title, cat_str, req.department
    )
    
    req.executed_actions = executed_actions
    req.execution_status = "Successfully Executed Across Microsoft Teams, GitHub & Outlook"
    
    req.audit_trail.append({
        "event": "Human Decision Approved in Notion",
        "approved_by": decision_by,
        "timestamp": datetime.now().isoformat()
    })
    
    # Log to Notion EDMG
    await notion_service.log_decision_to_edmg(req.request_code, "APPROVED", decision_by, req.audit_trail)
    
    db.save_request(req)
    return req

@router.post("/{request_id}/reject", response_model=BusinessRequest)
async def reject_request(request_id: str, reason: str = "Rejected during human review"):
    req = db.get_request(request_id)
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    
    req.status = RequestStatus.REJECTED
    req.execution_status = "Rejected"
    req.audit_trail.append({
        "event": "Human Decision Rejected in Notion",
        "reason": reason,
        "timestamp": datetime.now().isoformat()
    })
    
    await notion_service.log_decision_to_edmg(req.request_code, "REJECTED", "Manager", req.audit_trail)
    
    db.save_request(req)
    return req
