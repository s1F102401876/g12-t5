"use client";

import { AlertTriangle, FileText } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface LogEntry {
  timestamp: string;
  roomId: string;
  event: string;
}

interface EventLogProps {
  logs: LogEntry[];
}

export function EventLog({ logs }: EventLogProps) {
  return (
    <ScrollArea className="h-72">
      {logs.length === 0 ? (
        <div className="flex h-40 flex-col items-center justify-center px-4 text-center text-muted-foreground">
          <FileText className="mb-2 h-8 w-8" aria-hidden="true" />
          <p className="text-sm font-medium text-foreground">イベントなし</p>
          <p className="mt-1 text-xs">
            転倒を検知すると、新しいものからここに並びます。
          </p>
        </div>
      ) : (
        <div className="space-y-2 pr-3">
          {logs.map((log, index) => {
            const isFall = log.event === "FALL";
            return (
              <div
                key={`${log.timestamp}-${log.roomId}-${index}`}
                className={cn(
                  "flex items-center gap-3 rounded-lg border p-3 transition-colors",
                  isFall
                    ? "border-red-200 bg-red-50"
                    : "border-transparent bg-muted/70 hover:bg-muted"
                )}
              >
                <div className="shrink-0">
                  {isFall ? (
                    <Badge variant="destructive">
                      <AlertTriangle className="mr-1 h-3 w-3" aria-hidden="true" />
                      転倒
                    </Badge>
                  ) : (
                    <Badge variant="secondary">{log.event}</Badge>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{log.roomId}号室</p>
                  <p className="text-xs text-muted-foreground">{log.timestamp}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </ScrollArea>
  );
}
