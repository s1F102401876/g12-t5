"""設定モジュールのテスト"""

from safecare.config import settings


def test_settings_defaults() -> None:
    """設定のデフォルト値が正しく設定されていることを確認"""
    assert settings.HOST == "0.0.0.0"
    assert settings.PORT == 8000
    assert settings.BUFFER_SIZE == 10
    assert settings.FALL_THRESHOLD == 7
    assert settings.TARGET_FPS == 15