"use client";

import { HealthCheck } from "@/components/System/HealthCheck";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { logger, LogLevel } from "@/lib/logger";

export default function SystemPage() {
  const logs = logger.getLogs(LogLevel.WARN);

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        {/* ヘッダー */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
              システム管理
            </h1>
            <p className="text-muted-foreground mt-1">
              システムの状態監視とログ管理
            </p>
          </div>
          <Link href="/dashboard">
            <Button variant="outline">ダッシュボードに戻る</Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* ヘルスチェック */}
          <HealthCheck />

          {/* システム情報 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  className="h-5 w-5 text-blue-500"
                >
                  <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                  <line x1="8" y1="21" x2="16" y2="21" />
                  <line x1="12" y1="17" x2="12" y2="21" />
                </svg>
                システム情報
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <p className="text-sm font-medium">アプリケーション</p>
                  <Badge variant="secondary">SafeCare-AI v0.1.0</Badge>
                </div>

                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <p className="text-sm font-medium">フレームワーク</p>
                  <Badge variant="secondary">Next.js 15 + FastAPI</Badge>
                </div>

                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <p className="text-sm font-medium">AIモデル</p>
                  <Badge variant="secondary">YOLOv11</Badge>
                </div>

                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <p className="text-sm font-medium">通信プロトコル</p>
                  <Badge variant="secondary">WebSocket</Badge>
                </div>

                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <p className="text-sm font-medium">プライバシー</p>
                  <Badge variant="default">ローカル完結</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* ログ表示 */}
          <Card className="lg:col-span-2">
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
                    className="h-5 w-5 text-yellow-500"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <polyline points="10 9 9 9 8 9" />
                  </svg>
                  システムログ（警告以上）
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const logs = logger.exportLogs();
                    const blob = new Blob([logs], { type: "application/json" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `safecare-logs-${new Date().toISOString()}.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                >
                  ログエクスポート
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {logs.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      className="h-8 w-8 mx-auto mb-2"
                    >
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                      <polyline points="22 4 12 14.01 9 11.01" />
                    </svg>
                    <p>警告・エラーはありません</p>
                  </div>
                ) : (
                  logs.map((log, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-3 p-3 bg-muted rounded-lg"
                    >
                      <Badge
                        variant={
                          log.level === LogLevel.ERROR
                            ? "destructive"
                            : "secondary"
                        }
                        className="mt-0.5"
                      >
                        {LogLevel[log.level]}
                      </Badge>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm">{log.message}</p>
                        {log.data !== undefined && log.data !== null && (
                          <pre className="text-xs text-muted-foreground mt-1 overflow-auto">
                            {JSON.stringify(log.data, null, 2)}
                          </pre>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(log.timestamp).toLocaleString("ja-JP")}
                          {log.source && ` - ${log.source}`}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* フッター */}
        <div className="mt-8 text-center text-sm text-muted-foreground">
          <p>SafeCare-AI v0.1.0 | ローカル完結型介護見守りシステム</p>
          <p className="mt-1">
            システムに関するご質問は、管理者にお問い合わせください。
          </p>
        </div>
      </div>
    </div>
  );
}
