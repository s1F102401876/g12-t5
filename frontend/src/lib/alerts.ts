export interface AlertEvent {
  event: string;
  room_id: string;
  timestamp: number;
  detections?: Array<{
    class_name: string;
    confidence: number;
    bbox: number[];
  }>;
}

export interface LogEntry {
  timestamp: string;
  roomId: string;
  event: string;
}

export function createLogEntry(alert: AlertEvent): LogEntry {
  return {
    timestamp: new Date(alert.timestamp * 1000).toLocaleTimeString("ja-JP"),
    roomId: alert.room_id,
    event: alert.event,
  };
}

// サンプル居室データ
export const DEFAULT_ROOMS = [
  { id: "101", name: "101号室", hasAlert: false },
  { id: "102", name: "102号室", hasAlert: false },
  { id: "103", name: "103号室", hasAlert: false },
  { id: "104", name: "104号室", hasAlert: false },
  { id: "105", name: "105号室", hasAlert: false },
  { id: "106", name: "106号室", hasAlert: false },
];
