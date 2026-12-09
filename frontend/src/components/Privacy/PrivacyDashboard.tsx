"use client";

import { useState } from "react";
import { Shield } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { PrivacySettings } from "./PrivacySettings";

interface PrivacySettingsType {
  faceBlurring: boolean;
  dataRetention: "none" | "logs-only" | "anonymized";
  externalTransmission: boolean;
  consentRequired: boolean;
}

interface PrivacyStatus {
  faceBlurring: boolean;
  dataRetention: "none" | "logs-only" | "anonymized";
  externalTransmission: boolean;
  consentRequired: boolean;
  lastAudit: string;
}

const RETENTION_LABELS: Record<PrivacyStatus["dataRetention"], string> = {
  none: "保存しない",
  "logs-only": "ログのみ",
  anonymized: "匿名化データ",
};

export function PrivacyDashboard() {
  const [showSettings, setShowSettings] = useState(false);
  const [status, setStatus] = useState<PrivacyStatus>({
    faceBlurring: true,
    dataRetention: "logs-only",
    externalTransmission: false,
    consentRequired: true,
    lastAudit: new Date().toISOString(),
  });

  const handleSaveSettings = (settings: PrivacySettingsType) => {
    setStatus((prev) => ({
      ...prev,
      ...settings,
      lastAudit: new Date().toISOString(),
    }));
    setShowSettings(false);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="gap-3 space-y-0 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" aria-hidden="true" />
            プライバシー状態
          </CardTitle>
          <Button variant="outline" size="sm" onClick={() => setShowSettings(true)}>
            設定変更
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <StatusItem label="顔のぼかし">
              <Badge variant={status.faceBlurring ? "default" : "destructive"}>
                {status.faceBlurring ? "ON" : "OFF"}
              </Badge>
            </StatusItem>
            <StatusItem label="データ保存">
              <Badge variant="secondary">{RETENTION_LABELS[status.dataRetention]}</Badge>
            </StatusItem>
            <StatusItem label="外部送信">
              <Badge variant={status.externalTransmission ? "destructive" : "default"}>
                {status.externalTransmission ? "許可" : "禁止"}
              </Badge>
            </StatusItem>
            <StatusItem label="同意確認">
              <Badge variant={status.consentRequired ? "default" : "outline"}>
                {status.consentRequired ? "必須" : "任意"}
              </Badge>
            </StatusItem>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            最終更新 {new Date(status.lastAudit).toLocaleString("ja-JP")}
          </p>
        </CardContent>
      </Card>

      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
          <PrivacySettings
            onSave={handleSaveSettings}
            onCancel={() => setShowSettings(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StatusItem({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-muted px-3 py-3">
      <p className="text-sm text-muted-foreground">{label}</p>
      {children}
    </div>
  );
}
