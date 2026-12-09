"use client";

import { Download, Monitor, ScrollText } from "lucide-react";

import { HealthCheck } from "@/components/System/HealthCheck";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { logger, LogLevel } from "@/lib/logger";

const SYSTEM_FACTS = [
  { label: "アプリケーション", value: "SafeCare-AI v0.1.0" },
  { label: "フレームワーク", value: "Next.js 15 + FastAPI" },
  { label: "AIモデル", value: "YOLOv11" },
  { label: "通信", value: "WebSocket" },
  { label: "プライバシー", value: "ローカル完結" },
];

export default function SystemPage() {
  const logs = logger.getLogs(LogLevel.WARN);

  const exportLogs = () => {
    const payload = logger.exportLogs();
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `safecare-logs-${new Date().toISOString()}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell
      title="システム管理"
      description="サーバーの状態と、警告以上のログを確認します。"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <HealthCheck />

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Monitor className="h-4 w-4 text-primary" aria-hidden="true" />
              システム情報
            </CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-2">
              {SYSTEM_FACTS.map((fact) => (
                <div
                  key={fact.label}
                  className="flex items-center justify-between gap-3 rounded-lg bg-muted px-3 py-3"
                >
                  <dt className="text-sm text-muted-foreground">{fact.label}</dt>
                  <dd>
                    <Badge variant={fact.label === "プライバシー" ? "default" : "secondary"}>
                      {fact.value}
                    </Badge>
                  </dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="gap-3 space-y-0 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="flex items-center gap-2">
              <ScrollText className="h-4 w-4 text-amber-600" aria-hidden="true" />
              システムログ
            </CardTitle>
            <Button variant="outline" size="sm" onClick={exportLogs}>
              <Download className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              書き出す
            </Button>
          </CardHeader>
          <CardContent>
            <p className="mb-3 text-sm text-muted-foreground">
              警告とエラーだけを表示します。
            </p>
            <ScrollArea className="h-80">
              {logs.length === 0 ? (
                <div className="flex h-40 flex-col items-center justify-center text-center text-muted-foreground">
                  <p className="text-sm font-medium text-foreground">
                    警告・エラーはありません
                  </p>
                  <p className="mt-1 text-xs">問題が起きたとき、ここに残ります。</p>
                </div>
              ) : (
                <div className="space-y-2 pr-3">
                  {logs.map((log, index) => (
                    <div
                      key={`${log.timestamp}-${index}`}
                      className="flex items-start gap-3 rounded-lg bg-muted p-3"
                    >
                      <Badge
                        variant={log.level === LogLevel.ERROR ? "destructive" : "secondary"}
                        className="mt-0.5"
                      >
                        {LogLevel[log.level]}
                      </Badge>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm">{log.message}</p>
                        {log.data !== undefined && log.data !== null ? (
                          <pre className="mt-1 overflow-auto text-xs text-muted-foreground">
                            {JSON.stringify(log.data, null, 2)}
                          </pre>
                        ) : null}
                        <p className="mt-1 text-xs text-muted-foreground">
                          {new Date(log.timestamp).toLocaleString("ja-JP")}
                          {log.source ? ` · ${log.source}` : ""}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
