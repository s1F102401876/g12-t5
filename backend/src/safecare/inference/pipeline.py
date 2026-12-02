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
