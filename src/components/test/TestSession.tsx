"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import DictationWord from "./DictationWord";
import DictationFillBlank from "./DictationFillBlank";
import DictationSentence from "./DictationSentence";

interface WordData {
  id: string;
  word: string;
  definition: string;
  sentence: { english: string; chinese: string } | null;
}

interface TestSessionProps {
  unitId: string;
  unitName: string;
  words: WordData[];
  mode?: "word" | "fillblank" | "sentence";
}

interface RoundResult {
  correct: number;
  total: number;
  details: Array<{ wordId: string; correct: boolean; answer: string }>;
}

function getStars(percentage: number): number {
  if (percentage >= 0.9) return 3;
  if (percentage >= 0.6) return 2;
  return 1;
}

export default function TestSession({
  unitId,
  unitName,
  words,
  mode,
}: TestSessionProps) {
  const [round, setRound] = useState(1);
  const [roundResults, setRoundResults] = useState<RoundResult[]>([]);
  const [completed, setCompleted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  const isPractice = !!mode;

  // 准备有例句的单词
  const wordsWithSentences = words.filter((w) => w.sentence !== null);

  const modeLabels: Record<string, string> = {
    word: "听词拼写",
    fillblank: "句子填空",
    sentence: "整句听写",
  };

  const handlePracticeComplete = (results: Array<{ wordId: string; correct: boolean; answer: string }>) => {
    const correct = results.filter((r) => r.correct).length;
    setRoundResults([{ correct, total: results.length, details: results }]);
    setCompleted(true);
  };

  const handleRound1Complete = (results: Array<{ wordId: string; correct: boolean; answer: string }>) => {
    const correct = results.filter((r) => r.correct).length;
    setRoundResults((prev) => [
      ...prev,
      { correct, total: results.length, details: results },
    ]);
    setRound(2);
  };

  const handleRound2Complete = (results: Array<{ wordId: string; correct: boolean; answer: string }>) => {
    const correct = results.filter((r) => r.correct).length;
    setRoundResults((prev) => [
      ...prev,
      { correct, total: results.length, details: results },
    ]);
    setRound(3);
  };

  const handleRound3Complete = async (
    results: Array<{ wordId: string; correct: boolean; answer: string; score: number; total: number }>
  ) => {
    const correct = results.filter((r) => r.correct).length;
    const allResults = [
      ...roundResults,
      { correct, total: results.length, details: results },
    ];
    setRoundResults(allResults);
    setSubmitting(true);

    // 计算总分
    const totalCorrect = allResults.reduce((sum, r) => sum + r.correct, 0);
    const totalQuestions = allResults.reduce((sum, r) => sum + r.total, 0);

    // 提交结果
    const allDetails = allResults.flatMap((r) => r.details);
    await fetch("/api/test/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        unitId,
        type: "DICTATION",
        score: totalCorrect,
        total: totalQuestions,
        details: allDetails,
      }),
    });

    setSubmitting(false);
    setCompleted(true);
  };

  if (completed) {
    const totalCorrect = roundResults.reduce((sum, r) => sum + r.correct, 0);
    const totalQuestions = roundResults.reduce((sum, r) => sum + r.total, 0);
    const percentage = totalQuestions > 0 ? totalCorrect / totalQuestions : 0;

    if (isPractice) {
      return (
        <div className="flex flex-col items-center py-16 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {modeLabels[mode]} · 练习完成
          </h2>
          <p className="text-lg text-gray-600 mb-1">
            {totalCorrect} / {totalQuestions}
          </p>
          <p className="text-gray-400 mb-2">{unitName}</p>
          <p className="text-sm text-gray-400 mb-8">
            正确率 {Math.round(percentage * 100)}%
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => {
                setRoundResults([]);
                setCompleted(false);
              }}
              className="rounded-xl bg-[#FF9600] px-8 py-3 font-bold text-white hover:bg-[#E68600]"
            >
              再练一次
            </button>
            <button
              onClick={() => router.back()}
              className="rounded-xl border border-gray-300 px-8 py-3 font-medium text-gray-600 hover:bg-gray-50"
            >
              返回
            </button>
          </div>
        </div>
      );
    }

    const stars = getStars(percentage);

    return (
      <div className="flex flex-col items-center py-16 text-center">
        <div className="flex gap-1 mb-4">
          {Array.from({ length: 3 }, (_, i) => (
            <Star
              key={i}
              className={`w-12 h-12 text-[#FF9600] ${i < stars ? "fill-current" : ""}`}
            />
          ))}
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">测验完成！</h2>
        <p className="text-lg text-gray-600 mb-1">
          总分：{totalCorrect} / {totalQuestions}
        </p>
        <p className="text-gray-400 mb-2">{unitName}</p>

        <div className="w-full max-w-sm space-y-2 my-6">
          {["听词拼写", "句子填空", "整句听写"].map((name, i) => {
            const r = roundResults[i];
            if (!r) return null;
            return (
              <div
                key={name}
                className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-2"
              >
                <span className="text-sm text-gray-600">{name}</span>
                <span className="text-sm font-semibold">
                  {r.correct} / {r.total}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => {
              setRound(1);
              setRoundResults([]);
              setCompleted(false);
            }}
            className="rounded-xl bg-[#FF9600] px-8 py-3 font-bold text-white hover:bg-[#E68600]"
          >
            重试
          </button>
          <button
            onClick={() => router.back()}
            className="rounded-xl border border-gray-300 px-8 py-3 font-medium text-gray-600 hover:bg-gray-50"
          >
            返回
          </button>
        </div>
      </div>
    );
  }

  if (submitting) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-gray-400">提交中...</p>
      </div>
    );
  }

  // Single-mode practice
  if (isPractice) {
    return (
      <div className="mx-auto max-w-lg px-4">
        <h1 className="mb-2 text-center text-lg font-semibold text-gray-600 pt-6">
          {unitName} · {modeLabels[mode]}
        </h1>

        {mode === "word" && (
          <DictationWord
            words={words.map((w) => ({
              id: w.id,
              word: w.word,
              definition: w.definition,
            }))}
            onComplete={handlePracticeComplete}
          />
        )}

        {mode === "fillblank" && (
          <DictationFillBlank
            items={wordsWithSentences.map((w) => ({
              wordId: w.id,
              word: w.word,
              sentence: w.sentence!,
            }))}
            onComplete={handlePracticeComplete}
          />
        )}

        {mode === "sentence" && (
          <DictationSentence
            items={wordsWithSentences.map((w) => ({
              wordId: w.id,
              word: w.word,
              sentence: w.sentence!,
            }))}
            onComplete={handlePracticeComplete}
          />
        )}
      </div>
    );
  }

  // Full test (3 rounds)
  return (
    <div className="mx-auto max-w-lg px-4">
      <h1 className="mb-2 text-center text-lg font-semibold text-gray-600 pt-6">
        {unitName} · 听写测验
      </h1>

      {round === 1 && (
        <DictationWord
          words={words.map((w) => ({
            id: w.id,
            word: w.word,
            definition: w.definition,
          }))}
          onComplete={handleRound1Complete}
        />
      )}

      {round === 2 && (
        <DictationFillBlank
          items={wordsWithSentences.map((w) => ({
            wordId: w.id,
            word: w.word,
            sentence: w.sentence!,
          }))}
          onComplete={handleRound2Complete}
        />
      )}

      {round === 3 && (
        <DictationSentence
          items={wordsWithSentences.map((w) => ({
            wordId: w.id,
            word: w.word,
            sentence: w.sentence!,
          }))}
          onComplete={handleRound3Complete}
        />
      )}
    </div>
  );
}
