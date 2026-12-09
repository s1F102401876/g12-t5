"use client";

import Link from "next/link";
import { AlertTriangle, Video } from "lucide-react";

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
          ? "border-red-500 bg-red-500/10 shadow-lg shadow-red-500/20"
          : "border-border hover:border-primary/50"
      )}
    >
      <Link
        href={`/camera/${room.id}`}
        aria-label={`${room.name}のカメラを開く`}
        className="absolute inset-0 z-10 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <CardContent className="p-0">
        <div className="relative flex aspect-video items-center justify-center bg-muted/80">
          <div
            className="absolute inset-0 opacity-50"
            style={{
              backgroundImage:
                "linear-gradient(to right, hsl(var(--border)) 1px, transparent 1px), linear-gradient(to bottom, hsl(var(--border)) 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          />
          <Video
            className="relative h-8 w-8 text-muted-foreground"
            aria-hidden="true"
          />
          <div className="absolute left-2 top-2 flex items-center gap-2">
            <span
              className={cn(
                "block h-2.5 w-2.5 rounded-full ring-2 ring-background",
                room.hasAlert ? "bg-red-500" : "bg-emerald-500"
              )}
            />
            <Badge variant="secondary" className="bg-foreground/85 text-background">
              {room.id}号室
            </Badge>
          </div>
          {room.hasAlert ? (
            <div className="absolute right-2 top-2">
              <Badge variant="destructive" className="shadow-sm">
                <AlertTriangle className="mr-1 h-3 w-3" aria-hidden="true" />
                転倒検知
              </Badge>
            </div>
          ) : null}
        </div>
        <div className="px-3 py-2.5">
          <p className="text-sm font-medium text-foreground">{room.name}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">カメラ未接続</p>
        </div>
      </CardContent>
    </Card>
  );
}
