import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center px-4">
      <div className="text-6xl mb-4">🔍</div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">页面未找到</h2>
      <p className="text-gray-500 mb-6">你访问的页面不存在或已被移除</p>
      <Link
        href="/"
        className="rounded-xl bg-[#58CC02] px-6 py-3 font-bold text-white hover:bg-[#4CAD02]"
      >
        返回首页
      </Link>
    </div>
  );
}
