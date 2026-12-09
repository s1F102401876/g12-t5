"use client";

import { useState } from "react";
import { Filter } from "lucide-react";

import { EventHistory } from "@/components/History/EventHistory";
import { EventStatistics } from "@/components/History/EventStatistics";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";

function toRangeStart(value: string): Date | undefined {
  if (!value) return undefined;
  return new Date(`${value}T00:00:00`);
}

function toRangeEnd(value: string): Date | undefined {
  if (!value) return undefined;
  return new Date(`${value}T23:59:59`);
}

export default function HistoryPage() {
  const [startValue, setStartValue] = useState("");
  const [endValue, setEndValue] = useState("");
  const [selectedRoom, setSelectedRoom] = useState("");
  const [selectedEventType, setSelectedEventType] = useState("");

  const startDate = toRangeStart(startValue);
  const endDate = toRangeEnd(endValue);
  const rangeInvalid = Boolean(
    startDate && endDate && endDate.getTime() < startDate.getTime()
  );

  const clearFilters = () => {
    setStartValue("");
    setEndValue("");
    setSelectedRoom("");
    setSelectedEventType("");
  };

  return (
    <AppShell
      title="イベント履歴"
      description="期間・居室・種類で絞り込み、記録の確認と書き出しができます。"
    >
      <Card className="mb-6">
        <CardHeader className="flex flex-col gap-3 space-y-0 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-primary" aria-hidden="true" />
            絞り込み
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            条件をクリア
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="start-date">開始日</Label>
              <Input
                id="start-date"
                type="date"
                value={startValue}
                onChange={(event) => setStartValue(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end-date">終了日</Label>
              <Input
                id="end-date"
                type="date"
                value={endValue}
                onChange={(event) => setEndValue(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="room-filter">部屋</Label>
              <NativeSelect
                id="room-filter"
                value={selectedRoom}
                onChange={(event) => setSelectedRoom(event.target.value)}
              >
                <option value="">すべて</option>
                <option value="101">101号室</option>
                <option value="102">102号室</option>
                <option value="103">103号室</option>
                <option value="104">104号室</option>
                <option value="105">105号室</option>
                <option value="106">106号室</option>
              </NativeSelect>
            </div>
            <div className="space-y-2">
              <Label htmlFor="event-type-filter">イベントタイプ</Label>
              <NativeSelect
                id="event-type-filter"
                value={selectedEventType}
                onChange={(event) => setSelectedEventType(event.target.value)}
              >
                <option value="">すべて</option>
                <option value="FALL">転倒検知</option>
                <option value="SITTING">着座</option>
                <option value="STANDING">直立</option>
              </NativeSelect>
            </div>
          </div>
          {rangeInvalid ? (
            <p className="mt-3 text-sm text-destructive">
              終了日は開始日以降にしてください。
            </p>
          ) : null}
        </CardContent>
      </Card>

      <div className="mb-6">
        <EventStatistics
          startDate={rangeInvalid ? undefined : startDate}
          endDate={rangeInvalid ? undefined : endDate}
        />
      </div>

      <EventHistory
        roomId={selectedRoom || undefined}
        eventType={selectedEventType || undefined}
        startDate={rangeInvalid ? undefined : startDate}
        endDate={rangeInvalid ? undefined : endDate}
      />
    </AppShell>
  );
}
