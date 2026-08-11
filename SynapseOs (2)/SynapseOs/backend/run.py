import uvicorn

from app.database.init_db import init_db

if __name__ == "__main__":
    init_db()

    uvicorn.run(
        "app.main:app",
        host="127.0.0.1",
        port=8000,
        reload=False,
        log_level="debug",
    )