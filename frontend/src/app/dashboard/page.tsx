"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, House, ShieldCheck } from "lucide-react";

import { useWebSocket } from "@/hooks/useWebSocket";
import { GridView } from "@/components/Dashboard/GridView";
import { AlertOverlay } from "@/components/Dashboard/AlertOverlay";
import { EventLog } from "@/components/Dashboard/EventLog";
import { ConnectionStatus } from "@/components/ConnectionStatus";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { alertSoundPlayer } from "@/lib/sounds";
import {
  AlertEvent,
  LogEntry,
  createLogEntry,
  DEFAULT_ROOMS,
} from "@/lib/alerts";
import { cn } from "@/lib/utils";

const WS_URL = "ws://localhost:8000/ws/dashboard";

export default function DashboardPage() {
  const [alerts, setAlerts] = useState<AlertEvent[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [rooms, setRooms] = useState(DEFAULT_ROOMS);
  const [stats, setStats] = useState({
    totalRooms: DEFAULT_ROOMS.length,
    activeAlerts: 0,
    connectedRooms: 0,
  });
  const { toast } = useToast();

  const onMessage = useCallback(
    (event: MessageEvent) => {
      try {
        const data: AlertEvent = JSON.parse(event.data);
        if (data.event === "FALL") {
          setAlerts((prev) => [...prev, data]);
          setLogs((prev) => [createLogEntry(data), ...prev]);

          setRooms((prev) =>
            prev.map((room) =>
              room.id === data.room_id ? { ...room, hasAlert: true } : room
            )
          );

          alertSoundPlayer?.playAlert();

          toast({
            title: "⚠️ 転倒検知",
            description: `${data.room_id}号室で転倒を検知しました`,
            variant: "destructive",
          });
        }
      } catch {
        // JSONパースエラーは無視
      }
    },
    [toast]
  );

  const { connectionState, connect } = useWebSocket({
    url: WS_URL,
    onMessage,
  });

  useEffect(() => {
    connect();
  }, [connect]);

  useEffect(() => {
    setStats({
      totalRooms: rooms.length,
      activeAlerts: rooms.filter((room) => room.hasAlert).length,
      connectedRooms: rooms.length,
    });
  }, [rooms]);

  const dismissAlert = useCallback((index: number) => {
    setAlerts((prev) => {
      const removed = prev[index];
      if (removed) {
        setRooms((prevRooms) =>
          prevRooms.map((room) =>
            room.id === removed.room_id ? { ...room, hasAlert: false } : room
          )
        );
      }
      return prev.filter((_, i) => i !== index);
    });
  }, []);

  const calmRooms = stats.totalRooms - stats.activeAlerts;

  return (
    <AppShell
      title="見守り状況"
      description="居室の状態と転倒アラートをまとめて確認します。タイルを開くとその居室のカメラです。"
      actions={<ConnectionStatus state={connectionState} />}
    >
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              監視居室数
            </CardTitle>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
              <House className="h-4 w-4" aria-hidden="true" />
            </span>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold tracking-tight">
              {stats.totalRooms}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">室を監視中</p>
          </CardContent>
        </Card>
        <Card className={cn(stats.activeAlerts > 0 && "border-red-500")}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              アラート発生中
            </CardTitle>
            <span
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-lg",
                stats.activeAlerts > 0
                  ? "bg-red-500/10 text-red-600"
                  : "bg-secondary text-secondary-foreground"
              )}
            >
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            </span>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="text-3xl font-semibold tracking-tight">
                {stats.activeAlerts}
              </div>
              {stats.activeAlerts > 0 && (
                <Badge variant="destructive">要対応</Badge>
              )}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {stats.activeAlerts > 0 ? "件、確認が必要です" : "件、対応待ちはありません"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              平常な居室
            </CardTitle>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-700">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold tracking-tight">{calmRooms}</div>
            <p className="mt-1 text-xs text-muted-foreground">室は平常です</p>
          </CardContent>
        </Card>
      </div>

      <AlertOverlay alerts={alerts} onDismiss={dismissAlert} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>居室一覧</CardTitle>
              <p className="text-sm text-muted-foreground">
                赤い枠は転倒を検知した居室です。タイルを選ぶとカメラ端末を開きます。
              </p>
            </CardHeader>
            <CardContent>
              <GridView rooms={rooms} />
            </CardContent>
          </Card>
        </div>

        <div className="xl:sticky xl:top-24 xl:self-start">
          <Card>
            <CardHeader>
              <CardTitle>イベントログ</CardTitle>
              <p className="text-sm text-muted-foreground">
                この画面を開いてから受け取った通知です。
              </p>
            </CardHeader>
            <CardContent>
              <EventLog logs={logs} />
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
