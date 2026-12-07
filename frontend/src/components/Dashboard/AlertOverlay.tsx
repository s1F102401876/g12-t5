"use client";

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
    <div className="fixed top-4 right-4 z-50 space-y-3 max-w-sm">
      {alerts.map((alert, index) => (
        <Card
          key={`${alert.room_id}-${alert.timestamp}`}
          className="border-red-500 bg-red-500/10 shadow-lg shadow-red-500/20 animate-pulse cursor-pointer hover:shadow-xl transition-shadow"
          onClick={() => onDismiss(index)}
        >
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-0.5">
                  <div className="h-8 w-8 rounded-full bg-red-500/20 flex items-center justify-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      className="h-4 w-4 text-red-500"
                    >
                      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                      <line x1="12" y1="9" x2="12" y2="13" />
                      <line x1="12" y1="17" x2="12.01" y2="17" />
                    </svg>
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold text-red-500">
                      ⚠️ 転倒検知
                    </h4>
                    <Badge variant="destructive" className="text-xs">
                      緊急
                    </Badge>
                  </div>
                  <p className="text-sm font-medium">{alert.room_id}号室</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(alert.timestamp * 1000).toLocaleTimeString(
                      "ja-JP"
                    )}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 text-muted-foreground hover:text-foreground"
                onClick={(e) => {
                  e.stopPropagation();
                  onDismiss(index);
                }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  className="h-4 w-4"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
