"use client";

import { Check, Loader2, WifiOff } from "lucide-react";

import { ConnectionState } from "@/hooks/useWebSocket";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ConnectionStatusProps {
  state: ConnectionState;
}

const STATUS_CONFIG: Record<
  ConnectionState,
  {
    label: string;
    variant: "default" | "secondary" | "destructive" | "outline";
    icon: React.ReactNode;
  }
> = {
  connecting: {
    label: "接続中...",
    variant: "secondary",
    icon: <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />,
  },
  connected: {
    label: "接続中",
    variant: "default",
    icon: <Check className="h-3 w-3" aria-hidden="true" />,
  },
  disconnected: {
    label: "切断",
    variant: "destructive",
    icon: <WifiOff className="h-3 w-3" aria-hidden="true" />,
  },
};

export function ConnectionStatus({ state }: ConnectionStatusProps) {
  const config = STATUS_CONFIG[state];
  return (
    <Badge
      variant={config.variant}
      className={cn(
        "gap-1.5",
        state === "connected" && "bg-emerald-600 text-white hover:bg-emerald-700"
      )}
    >
      {config.icon}
      {config.label}
    </Badge>
  );
}
