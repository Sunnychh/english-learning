"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { signOut } from "next-auth/react";

interface UserSettings {
  name: string | null;
  email: string;
  level: string;
  settings: {
    ttsAccent?: string;
    wordsPerUnit?: number;
  };
}

const levels = [
  { value: "BEGINNER", label: "初级" },
  { value: "INTERMEDIATE", label: "中级" },
  { value: "ADVANCED", label: "高级" },
];

const accents = [
  { value: "en-US", label: "美式英语" },
  { value: "en-GB", label: "英式英语" },
];

export default function SettingsPage() {
  const [data, setData] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/user/settings")
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    if (!data) return;
    setSaving(true);
    await fetch("/api/user/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        level: data.level,
        name: data.name,
        settings: data.settings,
      }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-xl px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-24 rounded bg-gray-200" />
          <div className="h-12 rounded-xl bg-gray-100" />
          <div className="h-12 rounded-xl bg-gray-100" />
          <div className="h-12 rounded-xl bg-gray-100" />
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">设置</h1>

      <div className="space-y-6">
        {/* 用户名 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            用户名
          </label>
          <input
            type="text"
            value={data.name || ""}
            onChange={(e) => setData({ ...data, name: e.target.value })}
            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-base focus:border-[#58CC02] focus:outline-none"
          />
        </div>

        {/* 邮箱（只读） */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            邮箱
          </label>
          <input
            type="email"
            value={data.email}
            disabled
            className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-base text-gray-500"
          />
        </div>

        {/* 英语等级 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            英语等级
          </label>
          <div className="flex gap-2">
            {levels.map((l) => (
              <button
                key={l.value}
                onClick={() => setData({ ...data, level: l.value })}
                className={`flex-1 rounded-lg py-2.5 text-sm font-medium transition-colors ${
                  data.level === l.value
                    ? "bg-[#58CC02] text-white"
                    : "border border-gray-300 text-gray-600 hover:bg-gray-50"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* TTS 口音 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            TTS 口音
          </label>
          <div className="flex gap-2">
            {accents.map((a) => (
              <button
                key={a.value}
                onClick={() =>
                  setData({
                    ...data,
                    settings: { ...data.settings, ttsAccent: a.value },
                  })
                }
                className={`flex-1 rounded-lg py-2.5 text-sm font-medium transition-colors ${
                  (data.settings?.ttsAccent || "en-US") === a.value
                    ? "bg-[#1CB0F6] text-white"
                    : "border border-gray-300 text-gray-600 hover:bg-gray-50"
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>

        {/* 每单元单词数 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            每小单元单词数
          </label>
          <select
            value={data.settings?.wordsPerUnit || 10}
            onChange={(e) =>
              setData({
                ...data,
                settings: {
                  ...data.settings,
                  wordsPerUnit: Number(e.target.value),
                },
              })
            }
            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-base focus:border-[#58CC02] focus:outline-none"
          >
            <option value={5}>5 个</option>
            <option value={10}>10 个</option>
            <option value={15}>15 个</option>
            <option value={20}>20 个</option>
          </select>
        </div>

        {/* 保存按钮 */}
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full rounded-xl bg-[#58CC02] py-3 font-bold text-white hover:bg-[#4CAD02] disabled:opacity-50"
        >
          {saving ? "保存中..." : saved ? <><Check className="inline w-5 h-5 -mt-0.5" /> 已保存</> : "保存设置"}
        </button>

        {/* 分隔线 */}
        <hr className="border-gray-200" />

        {/* 退出登录 */}
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="w-full rounded-xl border border-[#FF4B4B] py-3 font-bold text-[#FF4B4B] hover:bg-[#FF4B4B]/5"
        >
          退出登录
        </button>
      </div>
    </div>
  );
}
