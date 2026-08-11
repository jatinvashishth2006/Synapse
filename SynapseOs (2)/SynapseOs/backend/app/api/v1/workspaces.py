from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.schemas.workspace import WorkspaceCreate
from app.services.workspace_service import WorkspaceService

router = APIRouter(
    prefix="/api/v1/workspaces",
    tags=["Workspaces"],
)


@router.post("/")
def create_workspace(
    workspace: WorkspaceCreate,
    db: Session = Depends(get_db),
):
    # Temporary owner_id
    owner_id = "demo-user"

    return WorkspaceService.create(
        db,
        workspace,
        owner_id,
    )


@router.get("/")
def get_workspaces(
    db: Session = Depends(get_db),
):
    return WorkspaceService.get_all(db)