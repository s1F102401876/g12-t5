"""FastAPI メインアプリケーション"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from safecare.config import settings
from safecare.routers import camera, dashboard, events, health

app = FastAPI(
    title="SafeCare-AI",
    description="介護見守り支援システム",
    version="0.1.0",
)

# CORS設定（開発用）
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ルーター登録
app.include_router(health.router)
app.include_router(camera.router)
app.include_router(dashboard.router)
app.include_router(events.router)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "safecare.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=True,
    )
