"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Download, FileText, Loader2 } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Event {
  id: number;
  event_type: string;
  room_id: string;
  timestamp: string;
  confidence: number | null;
  details: string | null;
  acknowledged: boolean;
  acknowledged_at: string | null;
  acknowledged_by: string | null;
}

interface EventHistoryProps {
  roomId?: string;
  eventType?: string;
  startDate?: Date;
  endDate?: Date;
}

export function EventHistory({
  roomId,
  eventType,
  startDate,
  endDate,
}: EventHistoryProps) {
  const [events, setEvents] = useState<Event[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const limit = 20;

  const filterKey = [
    roomId ?? "",
    eventType ?? "",
    startDate?.toISOString() ?? "",
    endDate?.toISOString() ?? "",
  ].join("|");
  const [appliedFilter, setAppliedFilter] = useState(filterKey);
  if (appliedFilter !== filterKey) {
    setAppliedFilter(filterKey);
    setPage(1);
  }

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        limit: limit.toString(),
        offset: ((page - 1) * limit).toString(),
      });

      if (roomId) params.append("room_id", roomId);
      if (eventType) params.append("event_type", eventType);
      if (startDate) params.append("start_date", startDate.toISOString());
      if (endDate) params.append("end_date", endDate.toISOString());

      const response = await fetch(
        `http://localhost:8000/api/events?${params}`
      );
      if (!response.ok) {
        setEvents([]);
        setTotal(0);
        setError("履歴を読み込めませんでした。");
        return;
      }
      const data = await response.json();
      setEvents(data.events);
      setTotal(data.total);
    } catch (fetchError) {
      console.error("Failed to fetch events:", fetchError);
      setEvents([]);
      setTotal(0);
      setError("履歴を読み込めませんでした。サーバーの起動を確認してください。");
    } finally {
      setLoading(false);
    }
  }, [page, roomId, eventType, startDate, endDate]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleAcknowledge = async (eventId: number) => {
    try {
      const response = await fetch(
        `http://localhost:8000/api/events/${eventId}/acknowledge`,
        { method: "POST" }
      );
      if (response.ok) {
        fetchEvents();
      }
    } catch (ackError) {
      console.error("Failed to acknowledge event:", ackError);
    }
  };

  const downloadExport = async (format: "csv" | "json") => {
    try {
      const params = new URLSearchParams();
      if (startDate) params.append("start_date", startDate.toISOString());
      if (endDate) params.append("end_date", endDate.toISOString());

      const response = await fetch(
        `http://localhost:8000/api/events/export/${format}?${params}`
      );
      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = `safecare-events-${new Date().toISOString()}.${format}`;
        anchor.click();
        URL.revokeObjectURL(url);
      }
    } catch (exportError) {
      console.error(`Failed to export ${format}:`, exportError);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const rangeStart = total === 0 ? 0 : (page - 1) * limit + 1;
  const rangeEnd = Math.min(page * limit, total);

  return (
    <Card>
      <CardHeader className="gap-4 space-y-0 sm:flex-row sm:items-center sm:justify-between">
        <CardTitle>イベント履歴</CardTitle>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => downloadExport("csv")}>
            <Download className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            CSV
          </Button>
          <Button variant="outline" size="sm" onClick={() => downloadExport("json")}>
            <Download className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            JSON
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex h-32 items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            履歴を読み込んでいます
          </div>
        ) : error ? (
          <div className="py-8 text-center text-sm text-muted-foreground">{error}</div>
        ) : events.length === 0 ? (
          <div className="py-8 text-center text-muted-foreground">
            <FileText className="mx-auto mb-2 h-8 w-8" aria-hidden="true" />
            <p className="text-sm">イベントがありません</p>
            <p className="mt-1 text-xs">条件を変えると、別の期間を探せます。</p>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              {events.map((event) => {
                const isFall = event.event_type === "FALL";
                return (
                  <div
                    key={event.id}
                    className={cn(
                      "flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center",
                      isFall && !event.acknowledged
                        ? "border-red-200 bg-red-50"
                        : "border-transparent bg-muted"
                    )}
                  >
                    <div className="shrink-0">
                      {isFall ? (
                        <Badge variant="destructive">転倒</Badge>
                      ) : (
                        <Badge variant="secondary">{event.event_type}</Badge>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-medium">{event.room_id}号室</p>
                        {event.confidence ? (
                          <span className="text-xs text-muted-foreground">
                            信頼度 {Math.round(event.confidence * 100)}%
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {new Date(event.timestamp).toLocaleString("ja-JP")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {event.acknowledged ? (
                        <Badge variant="outline" className="gap-1">
                          <Check className="h-3 w-3" aria-hidden="true" />
                          確認済み
                        </Badge>
                      ) : (
                        <Button
                          variant={isFall ? "destructive" : "outline"}
                          size="sm"
                          onClick={() => handleAcknowledge(event.id)}
                        >
                          確認
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">
                全{total}件中 {rangeStart}〜{rangeEnd}件
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page === 1}
                >
                  前へ
                </Button>
                <span className="min-w-16 text-center text-sm text-muted-foreground">
                  {page} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setPage((current) => Math.min(totalPages, current + 1))
                  }
                  disabled={page === totalPages}
                >
                  次へ
                </Button>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
