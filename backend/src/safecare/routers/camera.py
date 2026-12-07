"""カメラ映像受信ルーター"""

import json
import time

import cv2
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from safecare.inference.pipeline import InferencePipeline
from safecare.routers.dashboard import broadcast_alert

router = APIRouter()

# 部屋ごとの推論パイプライン管理
_pipelines: dict[str, InferencePipeline] = {}


def _get_pipeline(room_id: str) -> InferencePipeline:
    """部屋IDに対応するパイプラインを取得する（存在しない場合は作成）"""
    if room_id not in _pipelines:
        _pipelines[room_id] = InferencePipeline()
    return _pipelines[room_id]


@router.websocket("/ws/camera/{room_id}")
async def camera_stream(websocket: WebSocket, room_id: str) -> None:
    """カメラ映像のWebSocketエンドポイント

    クライアントからバイナリ映像フレームを受信し、
    YOLOv11で転倒検知を実行する。
    """
    await websocket.accept()
    pipeline = _get_pipeline(room_id)
    frame_count = 0
    last_alert_time: float = 0
    alert_cooldown = 5.0  # アラート間の最低間隔（秒）

    try:
        while True:
            data = await websocket.receive_bytes()
            frame_count += 1

            # 推論パイプラインでフレームを処理
            result = pipeline.process_frame(data)

            if not result["success"]:
                continue

            # 解析済みフレームをクライアントに返送（Base64エンコード）
            if result["annotated_frame"] is not None:
                _, buffer = cv2.imencode(".jpg", result["annotated_frame"])
                import base64
                frame_base64 = base64.b64encode(buffer).decode("utf-8")

                response = {
                    "type": "frame",
                    "room_id": room_id,
                    "frame": frame_base64,
                    "detections": result["detections"],
                    "dominant_class": result["dominant_class"],
                    "should_alert": result["should_alert"],
                }
                await websocket.send_text(json.dumps(response))

            # 転倒アラートをダッシュボードに配信
            if result["should_alert"]:
                current_time = time.time()
                if current_time - last_alert_time > alert_cooldown:
                    last_alert_time = current_time
                    alert_event = {
                        "event": "FALL",
                        "room_id": room_id,
                        "timestamp": current_time,
                        "detections": result["detections"],
                    }
                    await broadcast_alert(alert_event)

    except WebSocketDisconnect:
        pass
