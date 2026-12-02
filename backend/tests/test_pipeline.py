"""推論パイプラインのテスト"""

import numpy as np

from safecare.inference.pipeline import InferencePipeline


class TestInferencePipeline:
    """InferencePipelineクラスのテスト"""

    def test_decode_frame_valid_jpeg(self) -> None:
        """有効なJPEGデータが正しくデコードされることを確認"""
        import cv2

        # ダミー画像を作成してJPEGにエンコード
        dummy_frame = np.zeros((100, 100, 3), dtype=np.uint8)
        _, jpeg_data = cv2.imencode(".jpg", dummy_frame)

        pipeline = InferencePipeline()
        decoded = pipeline.decode_frame(jpeg_data.tobytes())
        assert decoded is not None
        assert decoded.shape == (100, 100, 3)

    def test_decode_frame_invalid_data(self) -> None:
        """無効なデータに対してNoneが返されることを確認"""
        pipeline = InferencePipeline()
        decoded = pipeline.decode_frame(b"invalid data")
        assert decoded is None

    def test_process_frame_invalid_data(self) -> None:
        """無効なデータでprocess_frameを呼んだ場合のエラーハンドリングを確認"""
        pipeline = InferencePipeline()
        result = pipeline.process_frame(b"invalid")
        assert result["success"] is False
        assert result["error"] is not None
        assert result["should_alert"] is False

    def test_reset(self) -> None:
        """reset()でパイプラインの状態がリセットされることを確認"""
        pipeline = InferencePipeline()
        pipeline.buffer.add("Fallen")
        pipeline.buffer.add("Fallen")
        pipeline.reset()
        assert pipeline.buffer.get_dominant_class() is None
