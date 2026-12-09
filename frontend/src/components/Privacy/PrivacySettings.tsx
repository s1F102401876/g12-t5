"use client";

import { useState } from "react";
import { Info, Shield } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface PrivacySettingsProps {
  onSave: (settings: PrivacySettings) => void;
  onCancel: () => void;
}

interface PrivacySettings {
  faceBlurring: boolean;
  dataRetention: "none" | "logs-only" | "anonymized";
  externalTransmission: boolean;
  consentRequired: boolean;
}

const RETENTION_OPTIONS: {
  value: PrivacySettings["dataRetention"];
  label: string;
  description: string;
}[] = [
  { value: "none", label: "保存しない", description: "解析結果も残しません" },
  { value: "logs-only", label: "ログのみ", description: "検知の記録だけ残します" },
  { value: "anonymized", label: "匿名化データ", description: "個人を特定しない形で残します" },
];

export function PrivacySettings({ onSave, onCancel }: PrivacySettingsProps) {
  const [settings, setSettings] = useState<PrivacySettings>({
    faceBlurring: true,
    dataRetention: "logs-only",
    externalTransmission: false,
    consentRequired: true,
  });

  return (
    <>
      <DialogHeader className="pr-8">
        <DialogTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" aria-hidden="true" />
          プライバシー設定
        </DialogTitle>
        <DialogDescription>
          顔のぼかしと、データの残し方を変更します。
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-3">
        <SettingRow
          title="顔のぼかし処理"
          description="検知された人物の顔を自動的にぼかします"
          action={
            <Button
              variant={settings.faceBlurring ? "default" : "destructive"}
              size="sm"
              onClick={() =>
                setSettings((prev) => ({
                  ...prev,
                  faceBlurring: !prev.faceBlurring,
                }))
              }
            >
              {settings.faceBlurring ? "ON" : "OFF"}
            </Button>
          }
        />

        <div className="space-y-2 rounded-lg bg-muted p-3">
          <p className="text-sm font-medium">データ保存</p>
          <p className="text-xs text-muted-foreground">
            残すデータの種類を選んでください
          </p>
          <div className="space-y-2">
            {RETENTION_OPTIONS.map((option) => {
              const selected = settings.dataRetention === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() =>
                    setSettings((prev) => ({
                      ...prev,
                      dataRetention: option.value,
                    }))
                  }
                  className={cn(
                    "flex w-full items-center justify-between rounded-md border px-3 py-2 text-left transition-colors",
                    selected
                      ? "border-primary bg-background"
                      : "border-transparent bg-background/60 hover:bg-background"
                  )}
                  aria-pressed={selected}
                >
                  <span>
                    <span className="block text-sm font-medium">{option.label}</span>
                    <span className="block text-xs text-muted-foreground">
                      {option.description}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "h-2.5 w-2.5 rounded-full",
                      selected ? "bg-primary" : "bg-border"
                    )}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <SettingRow
          title="外部データ送信"
          description="データを施設外へ送ることを許可します"
          action={
            <Button
              variant={settings.externalTransmission ? "destructive" : "outline"}
              size="sm"
              onClick={() =>
                setSettings((prev) => ({
                  ...prev,
                  externalTransmission: !prev.externalTransmission,
                }))
              }
            >
              {settings.externalTransmission ? "許可" : "禁止"}
            </Button>
          }
        />

        <SettingRow
          title="同意確認"
          description="利用前にプライバシーへの同意を必須にします"
          action={
            <Button
              variant={settings.consentRequired ? "default" : "outline"}
              size="sm"
              onClick={() =>
                setSettings((prev) => ({
                  ...prev,
                  consentRequired: !prev.consentRequired,
                }))
              }
            >
              {settings.consentRequired ? "必須" : "任意"}
            </Button>
          }
        />
      </div>

      <div className="flex items-start gap-2 rounded-lg bg-secondary p-3 text-secondary-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <p className="text-xs">
          これらの設定は厚生労働省のガイドラインに沿っています。あとから変更できます。
        </p>
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>
          キャンセル
        </Button>
        <Button onClick={() => onSave(settings)}>設定を保存</Button>
      </DialogFooter>
    </>
  );
}

function SettingRow({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg bg-muted p-3">
      <div className="space-y-0.5">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}
