from app.database.base import Base
from app.database.session import engine

# Import all models
from app.models.user import User
from app.models.workspace import Workspace


def init_db():
    Base.metadata.create_all(bind=engine)
    print("✅ Database tables created successfully!")