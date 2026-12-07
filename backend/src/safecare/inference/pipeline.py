"""推論パイプライン"""

from __future__ import annotations

from typing import Any

import cv2
import numpy as np

from safecare.config import settings
from safecare.inference.buffer import FrameBuffer
from safecare.inference.detector import FallDetector


class InferencePipeline:
    """カメラ映像フレームを受け取り、転倒検知結果を返すパイプライン

    バイナリ → 画像変換 → YOLOv11推論 → 判定安定化 の一連の処理を行う。

    Attributes:
        detector: YOLOv11検出器
        buffer: フレームバッファ
    """

    def __init__(
        self,
        detector: FallDetector | None = None,
        buffer: FrameBuffer | None = None,
    ) -> None:
        """パイプラインを初期化する

        Args:
            detector: 検出器のインスタンス。Noneの場合はデフォルトで作成
            buffer: バッファのインスタンス。Noneの場合はデフォルトで作成
        """
        self.detector = detector or FallDetector()
        self.buffer = buffer or FrameBuffer(
            size=settings.BUFFER_SIZE,
            threshold=settings.FALL_THRESHOLD,
        )

    def decode_frame(self, binary_data: bytes) -> np.ndarray | None:
        """バイナリデータをOpenCV画像に変換する

        Args:
            binary_data: JPEG形式のバイナリデータ

        Returns:
            BGR形式のNumPy配列。変換に失敗した場合はNone
        """
        nparr = np.frombuffer(binary_data, np.uint8)
        frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        return frame

    def process_frame(self, binary_data: bytes) -> dict[str, Any]:
        """フレームを処理し、検知結果を返す

        Args:
            binary_data: JPEG形式のバイナリデータ

        Returns:
            検知結果の辞書:
            - success: 処理が成功したかどうか
            - detections: 検出結果リスト
            - annotated_frame: 描画済みフレーム（検出成功時）
            - should_alert: アラートを発すべきかどうか
            - dominant_class: 最頻出クラス
            - error: エラーメッセージ（失敗時）
        """
        # バイナリ→画像変換
        frame = self.decode_frame(binary_data)
        if frame is None:
            return {
                "success": False,
                "detections": [],
                "annotated_frame": None,
                "should_alert": False,
                "dominant_class": None,
                "error": "Failed to decode frame",
            }

        # YOLOv11推論
        detections = self.detector.detect(frame)

        # 最頻出クラスをバッファに追加
        if detections:
            # 複数検出結果がある場合は最も信心度の高いもの採用
            primary = max(detections, key=lambda d: d["confidence"])
            self.buffer.add(primary["class_name"])
        else:
            self.buffer.add("Standing")  # 人物未検出時は安全側に分類

        # 描画済みフレーム生成
        annotated = self.detector.draw_detections(frame, detections)

        return {
            "success": True,
            "detections": detections,
            "annotated_frame": annotated,
            "should_alert": self.buffer.should_alert(),
            "dominant_class": self.buffer.get_dominant_class(),
            "error": None,
        }

    def reset(self) -> None:
        """パイプラインの状態をリセットする"""
        self.buffer.clear()
