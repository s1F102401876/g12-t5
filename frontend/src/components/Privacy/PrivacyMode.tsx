"use client";

import { useEffect, useState } from "react";
import { Check, Lock } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface PrivacyModeProps {
  onConsent: () => void;
  onDecline: () => void;
}

const POINTS = [
  {
    title: "ローカル処理",
    body: "映像は施設内のサーバーで処理され、外部に送信されません",
  },
  {
    title: "顔のぼかし",
    body: "検知された人物の顔は自動的にぼかし処理されます",
  },
  {
    title: "データ保存",
    body: "映像データは保存されず、解析結果のみが記録されます",
  },
];

export function PrivacyMode({ onConsent, onDecline }: PrivacyModeProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [countdown, setCountdown] = useState(10);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4 backdrop-blur-sm">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-primary" aria-hidden="true" />
            プライバシーに関する同意
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            このシステムは介護見守りのために映像を解析します。内容を確認してから同意してください。
          </p>

          <ul className="space-y-3">
            {POINTS.map((point) => (
              <li key={point.title} className="flex items-start gap-2">
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <p className="text-sm">
                  <span className="font-medium">{point.title}: </span>
                  {point.body}
                </p>
              </li>
            ))}
          </ul>

          <div className="rounded-lg bg-muted p-3">
            <p className="text-xs leading-relaxed text-muted-foreground">
              このシステムは厚生労働省のガイドラインに準拠しています。いつでもカメラの電源を切るか、システムを停止できます。
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Button
              onClick={() => {
                setIsVisible(false);
                onConsent();
              }}
              className="w-full"
              disabled={countdown > 0}
            >
              {countdown > 0 ? `同意する (${countdown}秒後)` : "同意する"}
            </Button>
            <Button variant="outline" onClick={onDecline} className="w-full">
              同意しない
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
