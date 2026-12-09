"use client";

import { useEffect, useState } from "react";
import { Activity, Loader2 } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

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

    if (typeof window !== "undefined" && "memory" in performance) {
      const memory = (
        performance as unknown as {
          memory: { usedJSHeapSize: number; jsHeapSizeLimit: number };
        }
      ).memory;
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
    const interval = setInterval(checkHealth, 30000);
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

  const memoryTone =
    status.memory.percentage > 80
      ? "bg-red-500"
      : status.memory.percentage > 60
        ? "bg-amber-500"
        : "bg-emerald-500";

  return (
    <Card>
      <CardHeader className="gap-3 space-y-0 sm:flex-row sm:items-center sm:justify-between">
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" aria-hidden="true" />
          システムヘルス
        </CardTitle>
        <Button variant="outline" size="sm" onClick={checkHealth} disabled={isChecking}>
          {isChecking ? (
            <>
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              確認中
            </>
          ) : (
            "更新"
          )}
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <StatusRow
            title="バックエンドサーバー"
            detail="FastAPI + YOLOv11"
            badge={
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
            }
          />
          {status.backend === "unhealthy" ? (
            <p className="text-xs text-destructive">
              サーバーに接続できません。バックエンドが起動しているか確認してください。
            </p>
          ) : null}

          <StatusRow
            title="AIモデル"
            detail="YOLOv11 転倒検知モデル"
            badge={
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
            }
          />

          <div className="rounded-lg bg-muted p-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-medium">メモリ使用量</p>
              <span className="text-sm text-muted-foreground">
                {status.memory.percentage}%
              </span>
            </div>
            <div
              className="h-2 w-full overflow-hidden rounded-full bg-background"
              role="progressbar"
              aria-valuenow={status.memory.percentage}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="メモリ使用量"
            >
              <div
                className={cn("h-2 rounded-full transition-all duration-300", memoryTone)}
                style={{ width: `${status.memory.percentage}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {formatBytes(status.memory.used)} / {formatBytes(status.memory.total)}
            </p>
          </div>

          {status.uptime > 0 ? (
            <p className="text-center text-xs text-muted-foreground">
              稼働時間 {formatUptime(status.uptime)}
            </p>
          ) : null}

          <p className="text-center text-xs text-muted-foreground">
            最終チェック {new Date(status.lastCheck).toLocaleString("ja-JP")}
            {" · "}30秒ごとに自動更新
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function StatusRow({
  title,
  detail,
  badge,
}: {
  title: string;
  detail: string;
  badge: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg bg-muted p-3">
      <div className="space-y-0.5">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-muted-foreground">{detail}</p>
      </div>
      {badge}
    </div>
  );
}
