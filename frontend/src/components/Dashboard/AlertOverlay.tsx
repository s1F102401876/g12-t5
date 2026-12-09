"use client";

import { AlertTriangle, X } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface AlertEvent {
  event: string;
  room_id: string;
  timestamp: number;
}

interface AlertOverlayProps {
  alerts: AlertEvent[];
  onDismiss: (index: number) => void;
}

export function AlertOverlay({ alerts, onDismiss }: AlertOverlayProps) {
  if (alerts.length === 0) return null;

  return (
    <div
      className="fixed right-4 top-24 z-50 flex max-h-[calc(100vh-8rem)] w-[min(100%-2rem,24rem)] flex-col gap-3 overflow-y-auto"
      aria-live="assertive"
    >
      {alerts.map((alert, index) => (
        <Card
          key={`${alert.room_id}-${alert.timestamp}`}
          className="cursor-pointer border-red-500 bg-red-50 shadow-lg transition-shadow hover:shadow-xl"
          onClick={() => onDismiss(index)}
        >
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-500/15">
                  <AlertTriangle className="h-4 w-4 text-red-600" aria-hidden="true" />
                </div>
                <div>
                  <div className="mb-1 flex items-center gap-2">
                    <h4 className="font-semibold text-red-600">⚠️ 転倒検知</h4>
                    <Badge variant="destructive" className="text-xs">
                      緊急
                    </Badge>
                  </div>
                  <p className="text-sm font-medium">{alert.room_id}号室</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {new Date(alert.timestamp * 1000).toLocaleTimeString("ja-JP")}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    タップして対応済みにする
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-foreground"
                aria-label={`${alert.room_id}号室の通知を閉じる`}
                onClick={(event) => {
                  event.stopPropagation();
                  onDismiss(index);
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
