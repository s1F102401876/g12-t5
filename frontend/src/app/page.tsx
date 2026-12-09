import Link from "next/link";
import { Camera, History, LayoutDashboard, Shield, Activity } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const ROOMS = ["101", "102", "103", "104", "105", "106"];

const SHORTCUTS = [
  {
    href: "/history",
    title: "履歴と統計",
    description: "過去の検知を絞り込んで、CSVまたはJSONで書き出せます。",
    icon: History,
  },
  {
    href: "/privacy",
    title: "プライバシー",
    description: "顔のぼかし、保存方針、同意の要否を確認します。",
    icon: Shield,
  },
  {
    href: "/system",
    title: "システム状態",
    description: "サーバーとモデルの稼働、警告ログを確認します。",
    icon: Activity,
  },
];

export default function Home() {
  return (
    <AppShell
      title="施設の見守り"
      description="転倒の確認、記録、プライバシー設定をここから開けます。映像は施設の外へ出しません。"
    >
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
        <Card className="md:col-span-2 lg:col-span-6">
          <CardContent className="flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between md:p-8">
            <div className="max-w-xl space-y-3">
              <Badge variant="secondary">ローカル完結</Badge>
              <h2 className="text-xl font-semibold tracking-tight">
                今の居室の状態を確認する
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                スタッフは見守り画面で全居室をまとめて見ます。各居室のカメラ端末は、その部屋の映像と検知結果だけを表示します。
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/dashboard">
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  見守り画面を開く
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/camera/101">
                  <Camera className="mr-2 h-4 w-4" />
                  101号室のカメラ
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2 lg:col-span-6">
          <CardHeader>
            <CardTitle>カメラ端末</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-3 text-sm text-muted-foreground">
              居室の端末では、その部屋の番号を開きます。
            </p>
            <div className="flex flex-wrap gap-2">
              {ROOMS.map((roomId) => (
                <Button key={roomId} asChild variant="secondary">
                  <Link href={`/camera/${roomId}`}>{roomId}号室</Link>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {SHORTCUTS.map((item) => (
          <Card key={item.href} className="md:col-span-2 lg:col-span-2">
            <CardHeader className="flex flex-row items-center gap-3 space-y-0">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                <item.icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <CardTitle>{item.title}</CardTitle>
            </CardHeader>
            <CardContent className="flex items-end justify-between gap-4">
              <p className="text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>
              <Button asChild variant="outline" className="shrink-0">
                <Link href={item.href}>開く</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </AppShell>
  );
}
