# SafeCare-AI

介護見守り支援システム — 「Webカメラ × ローカルAI」で介護職員の負担を軽減

## 概要

SafeCare-AI は、介護現場の「見守り・監視」業務をAIが肩代わりし、職員が「核心的ケア」に専念できるよう開発されたシステムです。

- **転倒検知**: YOLOv11 を用いたリアルタイム転倒検出
- **ローカル完結**: データが施設外に出ないためプライバシー保護
- **低コスト**: オープンソース + 既存PC/Webカメラで動作

## 技術スタック

| レイヤー | 技術 |
|---------|------|
| AI | YOLOv11 (ultralytics) |
| バックエンド | Python / FastAPI / WebSocket |
| フロントエンド | Next.js / React / TypeScript |
| UI | shadcn/ui / Tailwind CSS |
| 画像処理 | OpenCV |
| データベース | SQLite |
| パッケージ管理 | uv (Python) / npm (JS) |

## プロジェクト構成

```
├── backend/                 # FastAPI バックエンド
│   ├── src/safecare/
│   │   ├── main.py          # FastAPI アプリ
│   │   ├── config.py        # 設定管理
│   │   ├── database.py      # SQLiteデータベース
│   │   ├── routers/         # APIルーター
│   │   └── inference/       # YOLOv11 推論モジュール
│   ├── tests/               # pytest テスト
│   ├── models/              # AIモデル格納ディレクトリ
│   └── data/                # データベース格納ディレクトリ
├── frontend/                # Next.js フロントエンド
│   ├── src/
│   │   ├── app/             # ページ
│   │   ├── components/      # React コンポーネント
│   │   │   ├── Dashboard/   # ダッシュボード関連
│   │   │   ├── Privacy/     # プライバシー関連
│   │   │   ├── History/     # 履歴関連
│   │   │   ├── System/      # システム管理関連
│   │   │   └── ui/          # shadcn/ui コンポーネント
│   │   ├── hooks/           # カスタムフック
│   │   └── lib/             # ユーティリティ
│   └── src/__tests__/       # Jest テスト
├── docs/                    # 設計ドキュメント
├── docker-compose.yml       # Docker Compose 設定
└── .github/workflows/       # CI/CD パイプライン
```

---

## セットアップ

### 前提条件

| ソフトウェア | バージョン | 備考 |
|-------------|-----------|------|
| Python | 3.13+ | バックエンド用 |
| Node.js | 20+ | フロントエンド用 |
| Git | 2.0+ | リポジトリ管理用 |
| Webカメラ | - | クライアント端末用 |

### ステップ1: リポジトリのクローン

```bash
git clone https://github.com/s1F102401876/g12-t5.git
cd g12-t5
```

### ステップ2: AIモデルのダウンロード

SafeCare-AIは YOLOv11 の転倒検知モデルを使用します。モデルは Hugging Face からダウンロードできます。

#### 方法A: 手動ダウンロード（推奨）

```bash
# モデルディレクトリの作成
mkdir -p backend/models/human-fall-detection

# Hugging Faceからモデルをダウンロード
# ※ huggingface-hub パッケージが必要
pip install huggingface-hub

# モデルファイルのダウンロード
huggingface-cli download melihuzunoglu/human-fall-detection \
  --local-dir backend/models/human-fall-detection
```

#### 方法B: ultralyticsによる自動ダウンロード

モデルを手動でダウンロードしない場合、初回起動時に ultralytics が自動的にダウンロードします。ただし、この場合のモデルファイルはキャッシュディレクトリに保存され、プロジェクト内には残りません。

#### モデルファイルの確認

```bash
# モデルファイルが存在するか確認
ls -la backend/models/human-fall-detection/
# best.pt が存在すればOK
```

### ステップ3: バックエンドのセットアップ

```bash
cd backend

# 仮想環境の作成
python -m venv .venv

# 仮想環境の有効化
source .venv/bin/activate  # macOS/Linux
# .venv\Scripts\activate   # Windows

# パッケージマネージャーのインストール
pip install uv

# 依存関係のインストール
uv pip install --system .

# 開発用依存関係のインストール（テスト実行用）
pip install pytest pytest-cov pytest-asyncio

# データディレクトリの作成
mkdir -p data

# 動作確認
python -c "from safecare.config import settings; print(f'Model path: {settings.MODEL_PATH}')"
```

### ステップ4: フロントエンドのセットアップ

```bash
cd frontend

# 依存関係のインストール
npm install

# 動作確認
npm run build
```

### ステップ5: 環境変数の設定（オプション）

```bash
# プロジェクトルートに移動
cd ..

# 環境変数ファイルのコピー
cp .env.example .env

# 環境変数の編集（必要に応じて）
# nano .env または vim .env
```

---

## 起動方法

### バックエンドの起動

```bash
cd backend
source .venv/bin/activate
uvicorn safecare.main:app --reload --host 0.0.0.0 --port 8000
```

起動後、以下のメッセージが表示されます：
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
INFO:     Started reloader process
```

### フロントエンドの起動

別のターミナルで：

```bash
cd frontend
npm run dev
```

起動後、以下のメッセージが表示されます：
```
▲ Next.js 15.x.x
- Local:        http://localhost:3000
```

### アクセス先

| ページ | URL | 説明 |
|--------|-----|------|
| メインページ | http://localhost:3000 | トップページ |
| カメラ端末 | http://localhost:3000/camera/101 | 各居室のカメラ画面 |
| 管理ダッシュボード | http://localhost:3000/dashboard | 見守り用ダッシュボード |
| イベント履歴 | http://localhost:3000/history | 過去のイベント確認 |
| プライバシー管理 | http://localhost:3000/privacy | プライバシー設定 |
| システム管理 | http://localhost:3000/system | システム状態確認 |
| API ドキュメント | http://localhost:8000/docs | FastAPI自動ドキュメント |

---

## テスト実行

### バックエンドテスト

```bash
cd backend
source .venv/bin/activate
python -m pytest tests/ -v
```

カバレッジレポート付き：
```bash
python -m pytest tests/ -v --cov=safecare --cov-report=html
```

### フロントエンドテスト

```bash
cd frontend
npm test
```

ウォッチモード：
```bash
npm run test:watch
```

---

## Docker Compose（オプション）

Docker環境で実行する場合：

```bash
# イメージのビルドと起動
docker-compose up -d

# ログの確認
docker-compose logs -f

# 停止
docker-compose down
```

---

## トラブルシューティング

### モデルが見つからない場合

```
FileNotFoundError: Model not found at backend/models/human-fall-detection/best.pt
```

**対処法**: ステップ2のモデルダウンロードを実行してください。

### ポートが使用中の場合

```
OSError: [Errno 48] Address already in use
```

**対処法**: 
```bash
# プロセスの確認
lsof -i :8000  # バックエンド
lsof -i :3000  # フロントエンド

# プロセスの終了
kill -9 <PID>
```

### WebSocket接続が切れる場合

**対処法**: 
1. ネットワーク接続を確認
2. ファイアウォールの設定を確認
3. バックエンドサーバーが起動していることを確認

### 依存関係のインストールに失敗する場合

**対処法**:
```bash
# バックエンド
cd backend
rm -rf .venv
python -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install uv
uv pip install --system .

# フロントエンド
cd frontend
rm -rf node_modules package-lock.json
npm install
```

---

## アーキテクチャ

```
[カメラ端末] --WebSocket--> [FastAPI サーバー] --WebSocket--> [ダッシュボード]
     |                            |
  ブラウザ                    YOLOv11 推論
  (Next.js)               (ローカル推論)
```

1. カメラ端末がブラウザで映像を取得し、JPEGバイナリをWebSocketで送信
2. バックエンドがYOLOv11で転倒検知を実行
3. 検知結果をダッシュボードにリアルタイム配信
4. 転倒検知時はアラートを表示

---

## 主な機能

### 転倒検知
- YOLOv11によるリアルタイム転倒検出
- マルチパーソン対応
- 判定の安定化ロジック（バッファリング）

### ダッシュボード
- マルチビュー・グリッド表示
- 緊急アラート表示
- イベントログ

### プライバシー保護
- 顔ぼかし処理
- ローカル完結設計
- プライバシーモード（同意確認画面）

### データ管理
- SQLiteによるイベント保存
- 履歴ダッシュボード
- エクスポート機能（CSV/JSON）
- 統計情報

### システム管理
- ヘルスチェック
- 構造化ログ
- WebSocket再接続（指数バックオフ）

---

## 開発ドキュメント

| ドキュメント | 説明 |
|-------------|------|
| [要件定義書](docs/要件定義書.md) | システム要件の詳細 |
| [意思決定プロセス](docs/意思決定プロセス.md) | 技術選定の理由 |
| [開発ロードマップ](docs/開発ロードマップ.md) | 開発計画と進捗 |
| [セットアップガイド](docs/セットアップガイド.md) | 詳細なセットアップ手順 |
| [運用マニュアル](docs/運用マニュアル.md) | 日常運用の手順 |
| [ハードウェア構成ガイド](docs/ハードウェア構成ガイド.md) | 推奨ハードウェア構成 |
| [データ同意書テンプレート](docs/データ同意書テンプレート.md) | 入居者・家族向け同意書 |

---

## ライセンス

MIT License
