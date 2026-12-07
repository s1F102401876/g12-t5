"""ダッシュボード配信ルーター"""

import json

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

router = APIRouter()

# 接続中のダッシュボードクライアント管理
connected_dashboards: list[WebSocket] = []


@router.websocket("/ws/dashboard")
async def dashboard_stream(websocket: WebSocket) -> None:
    """ダッシュボード向けWebSocketエンドポイント

    解析済み映像と検知アラートをクライアントに配信する。
    """
    await websocket.accept()
    connected_dashboards.append(websocket)
    try:
        while True:
            # ダッシュボードからのメッセージ（的心な操作）を待機
            await websocket.receive_text()
    except WebSocketDisconnect:
        connected_dashboards.remove(websocket)


async def broadcast_alert(event: dict) -> None:
    """全ダッシュボードクライアントにアラートを配信する"""
    message = json.dumps(event)
    disconnected: list[WebSocket] = []
    for dashboard in connected_dashboards:
        try:
            await dashboard.send_text(message)
        except WebSocketDisconnect:
            disconnected.append(dashboard)
    for ws in disconnected:
        connected_dashboards.remove(ws)
