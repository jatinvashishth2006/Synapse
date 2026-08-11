from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.api import routes_requests, routes_agents, routes_notion, routes_webhooks

app = FastAPI(
    title="SynapseOS Backend API",
    description="AI-Native Enterprise Decision Intelligence Platform for Microsoft Hackathon (Notion Track)",
    version=settings.VERSION,
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS Setup for Frontend (Enterpro / React / Vite / Next.js)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers
app.include_router(routes_requests.router, prefix=settings.API_PREFIX)
app.include_router(routes_agents.router, prefix=settings.API_PREFIX)
app.include_router(routes_notion.router, prefix=settings.API_PREFIX)
app.include_router(routes_webhooks.router, prefix=settings.API_PREFIX)

@app.get("/")
async def root():
    return {
        "platform": "SynapseOS",
        "tagline": "From Fragmented Information to Intelligent Enterprise Decisions.",
        "track": "Notion Track - Microsoft Hackathon",
        "team": "AlgoCraft (Team ID: OCD3688CD879)",
        "status": "Online & Operational",
        "swagger_docs": "/docs",
        "notion_status_endpoint": "/api/notion/status"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=settings.DEBUG)
