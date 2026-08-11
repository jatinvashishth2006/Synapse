import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["platform"] == "SynapseOS"

def test_list_agents():
    response = client.get("/api/agents")
    assert response.status_code == 200
    agents = response.json()
    assert len(agents) == 5

def test_list_notion_sops():
    response = client.get("/api/notion/sops")
    assert response.status_code == 200
    sops = response.json()
    assert len(sops) >= 1

def test_create_and_approve_request():
    payload = {
        "title": "Hackathon Q3 Budget Approval",
        "category": "Budget Approval",
        "requested_by": "Sarah Johnson",
        "department": "Engineering",
        "amount_requested": 25000.0,
        "priority": "High",
        "description": "Budget approval for marketing campaign and cloud AI infrastructure deployment."
    }
    res = client.post("/api/requests", json=payload)
    assert res.status_code == 200
    req_data = res.json()
    req_id = req_data["id"]
    assert req_data["title"] == payload["title"]

    # Trigger Orchestration
    orch_res = client.post(f"/api/requests/{req_id}/orchestrate")
    assert orch_res.status_code == 200
    orch_data = orch_res.json()
    assert len(orch_data["agent_recommendations"]) == 5
    assert orch_data["status"] == "Pending Human Approval"

    # Approve Request
    appr_res = client.post(f"/api/requests/{req_id}/approve")
    assert appr_res.status_code == 200
    appr_data = appr_res.json()
    assert appr_data["status"] == "Approved"
    assert len(appr_data["executed_actions"]) >= 3
