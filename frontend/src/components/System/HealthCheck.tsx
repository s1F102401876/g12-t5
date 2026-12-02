"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface HealthStatus {
  backend: "healthy" | "unhealthy" | "unknown";
  model: "loaded" | "loading" | "error" | "unknown";
  memory: {
    used: number;
    total: number;
    percentage: number;
  };
  uptime: number;
  lastCheck: string;
}

export function HealthCheck() {
  const [status, setStatus] = useState<HealthStatus>({
    backend: "unknown",
    model: "unknown",
    memory: { used: 0, total: 0, percentage: 0 },
    uptime: 0,
    lastCheck: new Date().toISOString(),
  });
  const [isChecking, setIsChecking] = useState(false);

  const checkHealth = async () => {
    setIsChecking(true);
    try {
      // バックエンドのヘルスチェック
      const response = await fetch("http://localhost:8000/health");
      if (response.ok) {
        const data = await response.json();
        setStatus((prev) => ({
          ...prev,
          backend: "healthy",
          model: data.model_loaded ? "loaded" : "loading",
          lastCheck: new Date().toISOString(),
        }));
      } else {
        setStatus((prev) => ({
          ...prev,
          backend: "unhealthy",
          lastCheck: new Date().toISOString(),
        }));
      }
    } catch {
      setStatus((prev) => ({
        ...prev,
        backend: "unhealthy",
        lastCheck: new Date().toISOString(),
      }));
    }

    // メモリ使用量の取得（ブラウザのAPI）
    if (typeof window !== "undefined" && "memory" in performance) {
      const memory = (performance as unknown as { memory: { usedJSHeapSize: number; jsHeapSizeLimit: number } }).memory;
      setStatus((prev) => ({
        ...prev,
        memory: {
          used: memory.usedJSHeapSize,
          total: memory.jsHeapSizeLimit,
          percentage: Math.round(
            (memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100
          ),
        },
      }));
    }

    setIsChecking(false);
  };

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 30000); // 30秒ごとにチェック
    return () => clearInterval(interval);
  }, []);

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}時間${minutes}分`;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              className="h-5 w-5 text-green-500"
            >
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
            システムヘルス
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={checkHealth}
            disabled={isChecking}
          >
            {isChecking ? "確認中..." : "更新"}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* バックエンド状態 */}
          <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
            <div className="space-y-0.5">
              <p className="text-sm font-medium">バックエンドサーバー</p>
              <p className="text-xs text-muted-foreground">
                FastAPI + YOLOv11
              </p>
            </div>
            <Badge
              variant={
                status.backend === "healthy"
                  ? "default"
                  : status.backend === "unhealthy"
                  ? "destructive"
                  : "secondary"
              }
            >
              {status.backend === "healthy"
                ? "正常"
                : status.backend === "unhealthy"
                ? "異常"
                : "不明"}
            </Badge>
          </div>

          {/* モデル状態 */}
          <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
            <div className="space-y-0.5">
              <p className="text-sm font-medium">AIモデル</p>
              <p className="text-xs text-muted-foreground">
                YOLOv11 転倒検知モデル
              </p>
            </div>
            <Badge
              variant={
                status.model === "loaded"
                  ? "default"
                  : status.model === "error"
                  ? "destructive"
                  : "secondary"
              }
            >
              {status.model === "loaded"
                ? "読み込み済み"
                : status.model === "loading"
                ? "読み込み中"
                : status.model === "error"
                ? "エラー"
                : "不明"}
            </Badge>
          </div>

          {/* メモリ使用量 */}
          <div className="p-3 bg-muted rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium">メモリ使用量</p>
              <span className="text-sm text-muted-foreground">
                {status.memory.percentage}%
              </span>
            </div>
            <div className="w-full bg-background rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-300 ${
                  status.memory.percentage > 80
                    ? "bg-red-500"
                    : status.memory.percentage > 60
                    ? "bg-yellow-500"
                    : "bg-green-500"
                }`}
                style={{ width: `${status.memory.percentage}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {formatBytes(status.memory.used)} / {formatBytes(status.memory.total)}
            </p>
          </div>

          {/* 最終チェック */}
          <div className="text-xs text-muted-foreground text-center">
            最終チェック:{" "}
            {new Date(status.lastCheck).toLocaleString("ja-JP")}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
