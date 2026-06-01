"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Target } from "lucide-react";
import { assessmentQuestions } from "@/lib/assessment-data";

const levelLabels = {
  BEGINNER: { text: "初级", color: "text-[#58CC02]" },
  INTERMEDIATE: { text: "中级", color: "text-[#1CB0F6]" },
  ADVANCED: { text: "高级", color: "text-[#FF9600]" },
};

export default function AssessmentPage() {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [result, setResult] = useState<{
    level: string;
    score: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const question = assessmentQuestions[currentIndex];
  const progress = ((currentIndex + 1) / assessmentQuestions.length) * 100;

  const handleSelect = (optionIndex: number) => {
    if (selected !== null) return;
    setSelected(optionIndex);

    setTimeout(() => {
      const newAnswers = [...answers, optionIndex];
      setAnswers(newAnswers);
      setSelected(null);

      if (currentIndex < assessmentQuestions.length - 1) {
        setCurrentIndex(currentIndex + 1);
      } else {
        submitAssessment(newAnswers);
      }
    }, 500);
  };

  const submitAssessment = async (finalAnswers: number[]) => {
    setLoading(true);
    try {
      const res = await fetch("/api/assessment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: finalAnswers }),
      });
      const data = await res.json();
      setResult(data);
    } catch {
      setResult({ level: "BEGINNER", score: 0 });
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🔍</div>
          <p className="text-lg text-gray-600">正在评估你的英语水平...</p>
        </div>
      </div>
    );
  }

  if (result) {
    const levelInfo = levelLabels[result.level as keyof typeof levelLabels];
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="w-full max-w-md text-center space-y-6">
          <div className="flex justify-center"><Target className="w-14 h-14 text-[#58CC02]" /></div>
          <h1 className="text-2xl font-bold">测试完成！</h1>
          <div className="rounded-2xl bg-white p-8 shadow-lg space-y-4">
            <p className="text-gray-500">你的英语水平</p>
            <p className={`text-4xl font-bold ${levelInfo.color}`}>
              {levelInfo.text}
            </p>
            <p className="text-gray-400">得分：{result.score} / 30</p>
          </div>
          <button
            onClick={() => router.push("/")}
            className="w-full rounded-lg bg-[#58CC02] px-6 py-3 text-base font-semibold text-white hover:bg-[#4CAD02]"
          >
            开始学习
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="w-full max-w-lg space-y-8">
        {/* 进度条 */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-400">
            <span>英语水平测试</span>
            <span>
              {currentIndex + 1} / {assessmentQuestions.length}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-gray-200">
            <div
              className="h-2 rounded-full bg-[#58CC02] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* 题目 */}
        <div className="rounded-2xl bg-white p-6 shadow-lg">
          <h2 className="mb-6 text-lg font-semibold text-gray-900">
            {question.question}
          </h2>
          <div className="space-y-3">
            {question.options.map((option, i) => {
              let className =
                "w-full rounded-xl border-2 px-4 py-3 text-left text-base transition-all ";
              if (selected === null) {
                className += "border-gray-200 hover:border-[#58CC02] hover:bg-[#58CC02]/5";
              } else if (selected === i) {
                className +=
                  i === question.correctIndex
                    ? "border-[#58CC02] bg-[#58CC02]/10 text-[#58CC02]"
                    : "border-[#FF4B4B] bg-[#FF4B4B]/10 text-[#FF4B4B]";
              } else if (i === question.correctIndex && selected !== null) {
                className += "border-[#58CC02] bg-[#58CC02]/10 text-[#58CC02]";
              } else {
                className += "border-gray-200 opacity-50";
              }

              return (
                <button
                  key={i}
                  onClick={() => handleSelect(i)}
                  disabled={selected !== null}
                  className={className}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
