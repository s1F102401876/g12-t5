import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <h1 className="text-4xl font-bold mb-8">SafeCare-AI</h1>
      <p className="text-lg text-gray-600 mb-8">介護見守り支援システム</p>
      <div className="flex gap-4">
        <Link
          href="/camera/101"
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          カメラ端末（101号室）
        </Link>
        <Link
          href="/dashboard"
          className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          管理ダッシュボード
        </Link>
      </div>
    </main>
  );
}
