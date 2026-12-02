"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Room {
  id: string;
  name: string;
  hasAlert: boolean;
}

interface RoomTileProps {
  room: Room;
}

export function RoomTile({ room }: RoomTileProps) {
  return (
    <Card
      className={cn(
        "relative overflow-hidden transition-all duration-200 hover:shadow-md",
        room.hasAlert
          ? "border-red-500 bg-red-500/10 shadow-red-500/20 shadow-lg"
          : "border-border hover:border-primary/50"
      )}
    >
      <CardContent className="p-0">
        {/* カメラ映像プレースホルダー */}
        <div className="aspect-video flex items-center justify-center bg-muted/50">
          <div className="text-center p-4">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.5"
              className="h-8 w-8 mx-auto mb-2 text-muted-foreground"
            >
              <path d="M23 7l-7 5 7 5V7z" />
              <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
            </svg>
            <p className="text-muted-foreground text-sm font-medium">
              {room.name}
            </p>
            <p className="text-muted-foreground/60 text-xs mt-1">
              カメラ未接続
            </p>
          </div>
        </div>

        {/* アラート表示 */}
        {room.hasAlert && (
          <div className="absolute top-2 right-2">
            <Badge variant="destructive" className="animate-pulse shadow-lg">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                className="h-3 w-3 mr-1"
              >
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              転倒検知
            </Badge>
          </div>
        )}

        {/* 部屋番号表示 */}
        <div className="absolute bottom-2 left-2">
          <Badge variant="secondary" className="bg-black/70 text-white">
            {room.id}号室
          </Badge>
        </div>

        {/* ステータスインジケーター */}
        <div className="absolute top-2 left-2">
          <div
            className={cn(
              "h-2 w-2 rounded-full",
              room.hasAlert ? "bg-red-500 animate-pulse" : "bg-green-500"
            )}
          />
        </div>
      </CardContent>
    </Card>
  );
}
