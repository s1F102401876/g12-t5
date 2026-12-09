"use client";

import { useEffect, useState } from "react";
import { BarChart3, House, Loader2 } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Statistics {
  total_events: number;
  event_type_stats: Record<string, number>;
  room_stats: Record<string, number>;
}

interface EventStatisticsProps {
  startDate?: Date;
  endDate?: Date;
}

const EVENT_TYPE_LABELS: Record<string, string> = {
  FALL: "転倒検知",
  SITTING: "着座",
  STANDING: "直立",
};

export function EventStatistics({ startDate, endDate }: EventStatisticsProps) {
  const [stats, setStats] = useState<Statistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (startDate) params.append("start_date", startDate.toISOString());
        if (endDate) params.append("end_date", endDate.toISOString());

        const response = await fetch(
          `http://localhost:8000/api/events/statistics?${params}`
        );
        if (!response.ok) {
          setStats(null);
          setError("統計を取得できませんでした。");
          return;
        }
        const data = await response.json();
        setStats(data);
      } catch (fetchError) {
        console.error("Failed to fetch statistics:", fetchError);
        setStats(null);
        setError("統計を取得できませんでした。サーバーの起動を確認してください。");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [startDate, endDate]);

  if (loading) {
    return (
      <Card>
        <CardContent className="flex h-32 items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          統計を読み込んでいます
        </CardContent>
      </Card>
    );
  }

  if (!stats) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          {error ?? "統計を表示できません。"}
        </CardContent>
      </Card>
    );
  }

  const typeEntries = Object.entries(stats.event_type_stats);
  const roomEntries = Object.entries(stats.room_stats);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-primary" aria-hidden="true" />
            総イベント数
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-4xl font-semibold tracking-tight">
            {stats.total_events}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">件</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>イベントタイプ別</CardTitle>
        </CardHeader>
        <CardContent>
          {typeEntries.length === 0 ? (
            <p className="text-sm text-muted-foreground">この期間のイベントはありません。</p>
          ) : (
            <div className="space-y-2">
              {typeEntries.map(([type, count]) => (
                <div key={type} className="flex items-center justify-between gap-3">
                  <Badge variant={type === "FALL" ? "destructive" : "secondary"}>
                    {EVENT_TYPE_LABELS[type] || type}
                  </Badge>
                  <span className="text-sm font-medium">{count}件</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <House className="h-4 w-4 text-primary" aria-hidden="true" />
            部屋別統計
          </CardTitle>
        </CardHeader>
        <CardContent>
          {roomEntries.length === 0 ? (
            <p className="text-sm text-muted-foreground">部屋ごとの件数はまだありません。</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {roomEntries.map(([room, count]) => (
                <div
                  key={room}
                  className="flex flex-col items-center rounded-lg bg-muted px-4 py-4"
                >
                  <p className="text-2xl font-semibold">{count}</p>
                  <p className="text-sm text-muted-foreground">{room}号室</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
