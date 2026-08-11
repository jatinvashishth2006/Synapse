from sqlalchemy.orm import Session

from app.core.hashing import hash_password, verify_password
from app.core.jwt import create_access_token
from app.models.user import User
from app.repositories.user_repository import UserRepository
from app.schemas.user import UserRegister, UserLogin


class AuthService:

    @staticmethod
    def register(db: Session, data: UserRegister):

        existing = UserRepository.get_by_email(db, data.email)

        if existing:
            raise Exception("Email already registered")

        user = User(
            full_name=data.full_name,
            email=data.email,
            password=hash_password(data.password),
        )

        return UserRepository.create(db, user)

    @staticmethod
    def login(db: Session, data: UserLogin):

        user = UserRepository.get_by_email(db, data.email)

        if not user:
            raise Exception("Invalid credentials")

        if not verify_password(data.password, user.password):
            raise Exception("Invalid credentials")

        token = create_access_token(
            {
                "sub": user.email,
                "user_id": user.id,
            }
        )

        return {
            "access_token": token,
            "token_type": "bearer",
        }