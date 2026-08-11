import json
import os
from typing import Dict, List, Optional
from app.models.request import BusinessRequest, RequestStatus
from app.models.notion import NotionSOPItem

DB_FILE = "synapseos_db.json"

class MemoryDatabase:
    def __init__(self):
        self.requests: Dict[str, BusinessRequest] = {}
        self.sops: List[NotionSOPItem] = [
            NotionSOPItem(
                id="sop-001",
                title="Enterprise Budget & Expenditure Policy 2026",
                category="Finance",
                rules=[
                    "Budget requests under $50,000 require Department Head approval.",
                    "Budget requests over $50,000 require VP & CFO approval.",
                    "Projected ROI must exceed 20% within 12 months."
                ],
                max_budget_limit=50000.0,
                approval_levels_required=["Department Head", "Finance Lead"],
                last_updated="2026-01-15"
            ),
            NotionSOPItem(
                id="sop-002",
                title="Engineering Tech Stack & Security Policy",
                category="Engineering",
                rules=[
                    "All core microservices must follow REST / OpenAPI 3.0 specs.",
                    "New third-party dependencies must undergo vulnerability audit.",
                    "Resource allocation requires lead architect sign-off."
                ],
                approval_levels_required=["Engineering Manager", "Security Officer"],
                last_updated="2026-02-01"
            ),
            NotionSOPItem(
                id="sop-003",
                title="Enterprise Risk & Compliance Governance Framework",
                category="Risk & Compliance",
                rules=[
                    "Data handling must comply with GDPR, HIPAA, and ISO 27001.",
                    "Vendor assessments required for all third-party integrations.",
                    "High-priority changes require human-in-the-loop signoff in Notion."
                ],
                approval_levels_required=["Compliance Officer"],
                last_updated="2026-03-10"
            )
        ]
        self.load_from_disk()

    def save_request(self, req: BusinessRequest) -> BusinessRequest:
        self.requests[req.id] = req
        self.save_to_disk()
        return req

    def get_request(self, req_id: str) -> Optional[BusinessRequest]:
        return self.requests.get(req_id)

    def list_requests(self) -> List[BusinessRequest]:
        return sorted(list(self.requests.values()), key=lambda x: x.created_at, reverse=True)

    def get_sops(self) -> List[NotionSOPItem]:
        return self.sops

    def save_to_disk(self):
        try:
            data = {
                "requests": {k: v.model_dump() for k, v in self.requests.items()}
            }
            with open(DB_FILE, "w") as f:
                json.dump(data, f, indent=2)
        except Exception as e:
            print(f"[DB Warning] Could not persist to disk: {e}")

    def load_from_disk(self):
        if os.path.exists(DB_FILE):
            try:
                with open(DB_FILE, "r") as f:
                    data = json.load(f)
                    for k, v in data.get("requests", {}).items():
                        self.requests[k] = BusinessRequest(**v)
            except Exception as e:
                print(f"[DB Warning] Could not load disk cache: {e}")

db = MemoryDatabase()
