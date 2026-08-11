from sqlalchemy.orm import Session

from app.models.workspace import Workspace
from app.repositories.workspace_repository import WorkspaceRepository
from app.schemas.workspace import WorkspaceCreate


class WorkspaceService:

    @staticmethod
    def create(db: Session, data: WorkspaceCreate, owner_id: str):

        workspace = Workspace(
            name=data.name,
            description=data.description,
            owner_id=owner_id,
        )

        return WorkspaceRepository.create(db, workspace)

    @staticmethod
    def get_all(db: Session):
        return WorkspaceRepository.get_all(db)