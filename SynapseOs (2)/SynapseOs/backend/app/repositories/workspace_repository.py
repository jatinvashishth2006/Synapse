from sqlalchemy.orm import Session

from app.models.workspace import Workspace


class WorkspaceRepository:

    @staticmethod
    def create(db: Session, workspace: Workspace):
        db.add(workspace)
        db.commit()
        db.refresh(workspace)
        return workspace

    @staticmethod
    def get_all(db: Session):
        return db.query(Workspace).all()