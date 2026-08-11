import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    PROJECT_NAME: str = "SynapseOS Backend"
    VERSION: str = "1.0.0"
    API_PREFIX: str = "/api"
    
    # Server
    PORT: int = int(os.getenv("PORT", 8000))
    HOST: str = os.getenv("HOST", "0.0.0.0")
    DEBUG: bool = os.getenv("DEBUG", "True").lower() in ("true", "1", "t")
    
    # Notion API
    NOTION_API_KEY: str = os.getenv("NOTION_API_KEY", "")
    NOTION_SOP_DATABASE_ID: str = os.getenv("NOTION_SOP_DATABASE_ID", "")
    NOTION_APPROVAL_DATABASE_ID: str = os.getenv("NOTION_APPROVAL_DATABASE_ID", "")
    NOTION_EDMG_DATABASE_ID: str = os.getenv("NOTION_EDMG_DATABASE_ID", "")
    
    # OpenAI / Azure OpenAI
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    OPENAI_MODEL: str = os.getenv("OPENAI_MODEL", "gpt-4o")
    
    AZURE_OPENAI_API_KEY: str = os.getenv("AZURE_OPENAI_API_KEY", "")
    AZURE_OPENAI_ENDPOINT: str = os.getenv("AZURE_OPENAI_ENDPOINT", "")
    AZURE_OPENAI_DEPLOYMENT_NAME: str = os.getenv("AZURE_OPENAI_DEPLOYMENT_NAME", "gpt-4o")
    
    # CORS
    CORS_ORIGINS: list = ["*"]

settings = Settings()
