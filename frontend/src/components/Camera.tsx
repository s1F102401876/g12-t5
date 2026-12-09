"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { AlertTriangle, HeartPulse } from "lucide-react";

import { useWebSocket } from "@/hooks/useWebSocket";
import { ConnectionStatus } from "./ConnectionStatus";
import { VideoSender } from "./VideoSender";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CameraProps {
  roomId: string;
}

interface Detection {
  class_name: string;
  confidence: number;
  bbox: number[];
}

interface FrameResponse {
  type: string;
  room_id: string;
  frame: string;
  detections: Detection[];
  dominant_class: string;
  should_alert: boolean;
}

const CLASS_LABELS: Record<string, string> = {
  Fallen: "転倒",
  Sitting: "着座",
  Standing: "直立",
};

export function Camera({ roomId }: CameraProps) {
  const [lastDetection, setLastDetection] = useState<Detection | null>(null);
  const [isAlert, setIsAlert] = useState(false);

  const WS_URL = `ws://localhost:8000/ws/camera/${roomId}`;

  const onMessage = useCallback((event: MessageEvent) => {
    try {
      const data: FrameResponse = JSON.parse(event.data);
      if (data.type === "frame" && data.detections.length > 0) {
        setLastDetection(data.detections[0]);
        setIsAlert(data.should_alert);
      }
    } catch {
      // JSONパースエラーは無視
    }
  }, []);

  const { connectionState, connect, wsRef } = useWebSocket({
    url: WS_URL,
    onMessage,
  });

  const detectionTone =
    lastDetection?.class_name === "Fallen"
      ? "text-red-300"
      : lastDetection?.class_name === "Sitting"
        ? "text-amber-300"
        : "text-emerald-300";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b bg-card">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground"
              aria-label="トップへ戻る"
            >
              <HeartPulse className="h-5 w-5" />
            </Link>
            <div>
              <p className="text-[11px] text-muted-foreground">カメラ端末</p>
              <h1 className="text-lg font-semibold leading-tight">{roomId}号室</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ConnectionStatus state={connectionState} />
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard">見守り画面</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        <div
          className={cn(
            "relative overflow-hidden rounded-xl border-4 bg-black",
            isAlert ? "border-red-500" : "border-transparent ring-1 ring-border"
          )}
        >
          <VideoSender roomId={roomId} wsRef={wsRef} />

          {lastDetection ? (
            <div className="pointer-events-none absolute bottom-3 left-3 rounded-md bg-black/75 px-3 py-1.5 text-sm">
              <span className={detectionTone}>
                {CLASS_LABELS[lastDetection.class_name] ?? lastDetection.class_name}
              </span>
              <span className="ml-2 text-white/70">
                {(lastDetection.confidence * 100).toFixed(1)}%
              </span>
            </div>
          ) : null}
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            {connectionState === "connected"
              ? "映像をサーバーへ送っています。検知結果はこの画面に出ます。"
              : connectionState === "connecting"
                ? "サーバーへ接続しています。"
                : "未接続です。見守りを始めるには接続してください。"}
          </p>
          {connectionState === "disconnected" ? (
            <Button onClick={connect}>接続する</Button>
          ) : null}
        </div>

        {isAlert ? (
          <div className="mt-4 flex items-start gap-3 rounded-xl border border-red-500 bg-red-50 p-4 text-red-700">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-lg font-semibold">転倒を検知しました</p>
              <p className="mt-1 text-sm">
                {roomId}号室の様子を確認し、必要な対応をしてください。
              </p>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}
