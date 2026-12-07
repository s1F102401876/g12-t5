"""設定管理モジュール"""

from pathlib import Path


class Settings:
    """アプリケーション設定"""

    # パス（先に定義する必要がある）
    BASE_DIR: Path = Path(__file__).resolve().parent.parent.parent
    MODEL_DIR: Path = BASE_DIR / "models"

    # サーバー設定
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    # モデル設定
    MODEL_NAME: str = "melihuzunoglu/human-fall-detection"
    MODEL_PATH: Path = MODEL_DIR / "human-fall-detection" / "best.pt"
    CONFIDENCE_THRESHOLD: float = 0.5

    # 判定安定化ロジック
    BUFFER_SIZE: int = 10  # 直近Nフレーム
    FALL_THRESHOLD: int = 7  # Nフレーム中M回以上で転倒確定

    # カメラ設定
    TARGET_FPS: int = 15
    FRAME_WIDTH: int = 640
    FRAME_HEIGHT: int = 640

    # データベース設定
    DATABASE_PATH: str = str(BASE_DIR / "data" / "safecare.db")


settings = Settings()
