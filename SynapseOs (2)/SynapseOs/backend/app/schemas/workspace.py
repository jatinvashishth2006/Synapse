from datetime import datetime
from pydantic import BaseModel, Field


class WorkspaceCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    description: str = ""


class WorkspaceResponse(BaseModel):
    id: str
    name: str
    description: str
    owner_id: str
    created_at: datetime

    model_config = {
        "from_attributes": True
    }