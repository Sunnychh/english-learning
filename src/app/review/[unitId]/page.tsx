"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { PenLine, Star } from "lucide-react";
import TranslationChallenge from "@/components/review/TranslationChallenge";
import TranslationResult from "@/components/review/TranslationResult";
import { scoreTranslation, TranslationScoreResult } from "@/lib/translation-scorer";

interface WordWithSentence {
  id: string;
  word: string;
  sentence: { english: string; chinese: string };
}

interface UnitData {
  unitId: string;
  unitName: string;
  words: Array<{
    id: string;
    word: string;
    sentence: { english: string; chinese: string } | null;
    status: string;
  }>;
}

interface DetailItem {
  wordId: string;
  word: string;
  answer: string;
  referenceEnglish: string;
  score: number;
  result: TranslationScoreResult;
}

export default function ReviewPage() {
  const params = useParams();
  const router = useRouter();
  const unitId = params.unitId as string;

  const [items, setItems] = useState<WordWithSentence[]>([]);
  const [unitName, setUnitName] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState<"challenge" | "result" | "summary">("challenge");
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [currentResult, setCurrentResult] = useState<TranslationScoreResult | null>(null);
  const [allDetails, setAllDetails] = useState<DetailItem[]>([]);

  useEffect(() => {
    fetch(`/api/learn/${unitId}`)
      .then((res) => res.json())
      .then((data: UnitData) => {
        setUnitName(data.unitName);
        const withSentences = data.words
          .filter(
            (w) =>
              w.sentence !== null &&
              (w.status === "LEARNING" || w.status === "MASTERED")
          )
          .map((w) => ({
            id: w.id,
            word: w.word,
            sentence: w.sentence!,
          }));
        setItems(withSentences);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [unitId]);

  const handleSubmit = (answer: string) => {
    const current = items[currentIndex];
    const result = scoreTranslation(
      answer,
      current.sentence.english,
      current.word
    );
    setCurrentAnswer(answer);
    setCurrentResult(result);
    setPhase("result");

    setAllDetails((prev) => [
      ...prev,
      {
        wordId: current.id,
        word: current.word,
        answer,
        referenceEnglish: current.sentence.english,
        score: result.score,
        result,
      },
    ]);
  };

  const handleNext = async () => {
    if (currentIndex < items.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setPhase("challenge");
      setCurrentResult(null);
      setCurrentAnswer("");
    } else {
      // 提交结果
      const totalScore = allDetails.reduce((sum, d) => sum + d.score, 0);
      const maxScore = allDetails.length * 100;
      await fetch("/api/review/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          unitId,
          score: totalScore,
          total: maxScore,
          details: allDetails,
        }),
      });
      setPhase("summary");
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-lg px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-4 w-40 rounded bg-gray-200 mx-auto" />
          <div className="h-2 rounded-full bg-gray-200" />
          <div className="h-40 rounded-2xl bg-gray-100" />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
        <div className="flex justify-center mb-3"><PenLine className="w-10 h-10 text-gray-400" /></div>
        <p className="text-gray-500">请先完成学习再进行翻译复习</p>
      </div>
    );
  }

  if (phase === "summary") {
    const totalScore = allDetails.reduce((sum, d) => sum + d.score, 0);
    const avgScore = Math.round(totalScore / allDetails.length);
    const stars = avgScore >= 90 ? 3 : avgScore >= 60 ? 2 : 1;
    const weakWords = allDetails.filter((d) => d.score < 60);

    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="flex gap-1 justify-center mb-4">
          {Array.from({ length: 3 }, (_, i) => (
            <Star
              key={i}
              className={`w-12 h-12 text-[#FF9600] ${i < stars ? "fill-current" : ""}`}
            />
          ))}
        </div>
        <h2 className="text-2xl font-bold mb-2">翻译复习完成！</h2>
        <p className="text-lg text-gray-600 mb-1">
          平均得分：{avgScore} 分
        </p>
        <p className="text-gray-400 mb-6">{unitName}</p>

        {weakWords.length > 0 && (
          <div className="mb-6">
            <p className="text-sm text-gray-500 mb-2">需要加强的单词：</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {weakWords.map((w) => (
                <span
                  key={w.wordId}
                  className="rounded-full bg-[#FF4B4B]/10 px-3 py-1 text-sm text-[#FF4B4B]"
                >
                  {w.word}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-3 justify-center">
          <button
            onClick={() => {
              setCurrentIndex(0);
              setPhase("challenge");
              setAllDetails([]);
              setCurrentResult(null);
              setCurrentAnswer("");
            }}
            className="rounded-xl bg-[#CE82FF] px-8 py-3 font-bold text-white hover:bg-[#B86FE6]"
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

  return (
    <div className="mx-auto max-w-lg px-4">
      <h1 className="pt-6 text-center text-lg font-semibold text-gray-600">
        {unitName} · 中译英复习
      </h1>

      {phase === "challenge" && (
        <TranslationChallenge
          chinese={items[currentIndex].sentence.chinese}
          targetWord={items[currentIndex].word}
          current={currentIndex + 1}
          total={items.length}
          onSubmit={handleSubmit}
        />
      )}

      {phase === "result" && currentResult && (
        <TranslationResult
          userAnswer={currentAnswer}
          referenceEnglish={items[currentIndex].sentence.english}
          result={currentResult}
          onNext={handleNext}
          isLast={currentIndex === items.length - 1}
        />
      )}
    </div>
  );
}
