"use client";

import { ParsedWord } from "@/lib/excel-parser";

interface ImportPreviewProps {
  words: ParsedWord[];
  groups: Record<string, ParsedWord[]>;
  name: string;
  onNameChange: (name: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}

export default function ImportPreview({
  words,
  groups,
  name,
  onNameChange,
  onConfirm,
  onCancel,
  loading,
}: ImportPreviewProps) {
  return (
    <div className="space-y-6">
      {/* 概览 */}
      <div className="flex gap-4">
        <div className="flex-1 rounded-xl bg-[#58CC02]/10 p-4 text-center">
          <p className="text-2xl font-bold text-[#58CC02]">{words.length}</p>
          <p className="text-sm text-gray-500">单词</p>
        </div>
        <div className="flex-1 rounded-xl bg-[#1CB0F6]/10 p-4 text-center">
          <p className="text-2xl font-bold text-[#1CB0F6]">
            {Object.keys(groups).length}
          </p>
          <p className="text-sm text-gray-500">单元</p>
        </div>
      </div>

      {/* 词表名称 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          词表名称
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base focus:border-[#58CC02] focus:outline-none focus:ring-1 focus:ring-[#58CC02]"
          placeholder="例如：雅思核心词汇"
        />
      </div>

      {/* 预览表格 */}
      <div className="overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left font-medium text-gray-500">
                单词
              </th>
              <th className="px-4 py-2 text-left font-medium text-gray-500">
                释义
              </th>
              <th className="px-4 py-2 text-left font-medium text-gray-500">
                音标
              </th>
              <th className="px-4 py-2 text-left font-medium text-gray-500">
                单元
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {words.slice(0, 20).map((w, i) => (
              <tr key={i}>
                <td className="px-4 py-2 font-medium">{w.word}</td>
                <td className="px-4 py-2 text-gray-600">{w.definition}</td>
                <td className="px-4 py-2 text-gray-400">{w.phonetic || "-"}</td>
                <td className="px-4 py-2 text-gray-400">{w.unit || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {words.length > 20 && (
          <p className="bg-gray-50 px-4 py-2 text-center text-sm text-gray-400">
            还有 {words.length - 20} 个单词未显示
          </p>
        )}
      </div>

      {/* 按钮 */}
      <div className="flex gap-3">
        <button
          onClick={onCancel}
          className="flex-1 rounded-lg border border-gray-300 px-4 py-3 text-base font-medium text-gray-600 hover:bg-gray-50"
        >
          取消
        </button>
        <button
          onClick={onConfirm}
          disabled={loading || !name.trim()}
          className="flex-1 rounded-lg bg-[#58CC02] px-4 py-3 text-base font-semibold text-white hover:bg-[#4CAD02] disabled:opacity-50"
        >
          {loading ? "导入中..." : "确认导入"}
        </button>
      </div>
    </div>
  );
}
