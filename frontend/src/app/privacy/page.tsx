"use client";

import { PrivacyDashboard } from "@/components/Privacy/PrivacyDashboard";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const POLICY_SECTIONS = [
  {
    title: "データの取り扱い",
    body: "SafeCare-AIは、介護見守り支援システムとして、入居者の安全を確保するために映像データを解析します。本システムは、以下の原則に従いデータを取り扱います。",
  },
  {
    title: "ローカル処理の原則",
    body: "すべての映像データは、施設内のサーバーで処理されます。データがインターネットを経由して外部に送信されることはありません。これにより、データ漏洩のリスクを物理的に抑えています。",
  },
  {
    title: "顔のぼかし処理",
    body: "検知された人物の顔は、自動的にぼかし処理されます。これにより、個人が特定されるリスクを軽減しています。",
  },
  {
    title: "データ保存",
    body: "映像データは保存されず、解析結果（転倒検知イベントなど）のみが記録されます。記録されたデータは、施設の管理目的でのみ使用されます。",
  },
  {
    title: "同意と透明性",
    body: "本システムの使用にあたり、入居者およびその家族からの同意を得ることを前提とします。システムの動作原理とデータの取り扱い方法を、分かりやすく説明する必要があります。",
  },
  {
    title: "法規制への準拠",
    body: "本システムは、厚生労働省が公表している介護施設における監視カメラの使用に関する考え方に沿って設計しています。個人情報保護法、介護保険法などの関連法規を遵守します。",
  },
];

export default function PrivacyPage() {
  return (
    <AppShell
      title="プライバシー管理"
      description="ぼかし、保存、外部送信、同意の状態を確認し、必要なときだけ変更します。"
    >
      <PrivacyDashboard />

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>プライバシーポリシー</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-5">
            {POLICY_SECTIONS.map((section, index) => (
              <li key={section.title} className="space-y-1">
                <h3 className="text-sm font-semibold">
                  {index + 1}. {section.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {section.body}
                </p>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        プライバシーに関する質問は、施設の管理者にお問い合わせください。
      </p>
    </AppShell>
  );
}
