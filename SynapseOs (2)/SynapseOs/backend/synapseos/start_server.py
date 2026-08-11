import uvicorn
from app.config import settings

if __name__ == "__main__":
    print("=" * 60)
    print(" 🚀 Starting SynapseOS Backend Server...")
    print(" 🧠 Track: Notion Track - Microsoft Hackathon")
    print(" 📖 Interactive API Docs: http://localhost:8000/docs")
    print("=" * 60)
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=settings.DEBUG)
