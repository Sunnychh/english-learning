"use client";

import { TranslationScoreResult } from "@/lib/translation-scorer";

interface TranslationResultProps {
  userAnswer: string;
  referenceEnglish: string;
  result: TranslationScoreResult;
  onNext: () => void;
  isLast: boolean;
}

export default function TranslationResult({
  userAnswer,
  referenceEnglish,
  result,
  onNext,
  isLast,
}: TranslationResultProps) {
  const matchedSet = new Set(result.matchedKeywords);
  const missedSet = new Set(result.missedKeywords);

  // 高亮参考答案中的关键词
  const highlightReference = () => {
    const words = referenceEnglish.split(/(\s+)/);
    return words.map((w, i) => {
      const clean = w.toLowerCase().replace(/[^\w]/g, "");
      if (matchedSet.has(clean)) {
        return (
          <span key={i} className="text-[#58CC02] font-semibold">
            {w}
          </span>
        );
      }
      if (missedSet.has(clean)) {
        return (
          <span key={i} className="text-[#FF4B4B] font-semibold underline">
            {w}
          </span>
        );
      }
      return <span key={i}>{w}</span>;
    });
  };

  return (
    <div className="flex flex-col items-center py-8 w-full max-w-md mx-auto">
      {/* 分数 */}
      <div className="text-center mb-6">
        <div
          className={`text-5xl font-bold ${
            result.score >= 70
              ? "text-[#58CC02]"
              : result.score >= 50
                ? "text-[#FF9600]"
                : "text-[#FF4B4B]"
          }`}
        >
          {result.score}
        </div>
        <p className="text-sm text-gray-500 mt-1">{result.feedback}</p>
      </div>

      {/* 对比 */}
      <div className="w-full space-y-4">
        <div className="rounded-xl bg-gray-50 p-4">
          <p className="text-xs text-gray-400 mb-1">你的翻译</p>
          <p className="text-base text-gray-700">{userAnswer}</p>
        </div>
        <div className="rounded-xl bg-gray-50 p-4">
          <p className="text-xs text-gray-400 mb-1">参考答案</p>
          <p className="text-base leading-relaxed">{highlightReference()}</p>
          <p className="text-xs text-gray-400 mt-2">
            <span className="text-[#58CC02]">绿色</span> = 匹配 ·{" "}
            <span className="text-[#FF4B4B]">红色</span> = 遗漏
          </p>
        </div>
      </div>

      <button
        onClick={onNext}
        className="mt-6 w-full rounded-xl bg-[#CE82FF] py-3 font-bold text-white hover:bg-[#B86FE6]"
      >
        {isLast ? "查看总结" : "下一题"}
      </button>
    </div>
  );
}
